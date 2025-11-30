-- ============================================
-- FASE 1: Storage Bucket
-- ============================================

-- Create bucket for conversation media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
  'conversation-media', 
  'conversation-media', 
  true,
  52428800, -- 50MB limit
  ARRAY['audio/webm', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 
        'image/jpeg', 'image/png', 'image/webp', 'image/gif',
        'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain']
)
ON CONFLICT (id) DO NOTHING;

-- RLS policies for conversation-media bucket
CREATE POLICY "Tenants can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'conversation-media' 
  AND (storage.foldername(name))[1] IN (
    SELECT tenant_id::text FROM user_roles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Tenants can view their media"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'conversation-media' 
  AND (storage.foldername(name))[1] IN (
    SELECT tenant_id::text FROM user_roles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Public can view media"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'conversation-media');

-- ============================================
-- FASE 2: Update Messages Table
-- ============================================

-- Add columns for media metadata and transcription
ALTER TABLE public.messages 
ADD COLUMN IF NOT EXISTS transcription TEXT,
ADD COLUMN IF NOT EXISTS media_metadata JSONB DEFAULT '{}'::jsonb;

-- Create index for faster queries on media messages
CREATE INDEX IF NOT EXISTS idx_messages_media_type ON public.messages(message_type) WHERE message_type != 'text';

-- ============================================
-- FASE 3: Update Conversation Contexts Table
-- ============================================

-- Add columns for AI-generated summaries
ALTER TABLE public.conversation_contexts
ADD COLUMN IF NOT EXISTS ai_summary TEXT,
ADD COLUMN IF NOT EXISTS customer_objective TEXT,
ADD COLUMN IF NOT EXISTS key_topics TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative', NULL)),
ADD COLUMN IF NOT EXISTS summary_last_updated_at TIMESTAMPTZ;

-- Create index for filtering by sentiment
CREATE INDEX IF NOT EXISTS idx_conversation_contexts_sentiment ON public.conversation_contexts(sentiment) WHERE sentiment IS NOT NULL;

-- ============================================
-- FASE 4: Tags System
-- ============================================

-- Create conversation_tags table
CREATE TABLE IF NOT EXISTS public.conversation_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#808080',
  category TEXT CHECK (category IN ('case_type', 'status', 'priority', 'custom', NULL)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, name)
);

-- Enable RLS
ALTER TABLE public.conversation_tags ENABLE ROW LEVEL SECURITY;

-- RLS policies for conversation_tags
CREATE POLICY "Users can view their tenant tags"
ON public.conversation_tags
FOR SELECT
TO authenticated
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Admins can manage tags"
ON public.conversation_tags
FOR ALL
TO authenticated
USING (has_role_in_tenant(auth.uid(), tenant_id, 'admin'));

-- Create conversation_tag_relations table
CREATE TABLE IF NOT EXISTS public.conversation_tag_relations (
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.conversation_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  PRIMARY KEY (conversation_id, tag_id)
);

-- Enable RLS
ALTER TABLE public.conversation_tag_relations ENABLE ROW LEVEL SECURITY;

-- RLS policies for conversation_tag_relations
CREATE POLICY "Users can view conversation tags"
ON public.conversation_tag_relations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = conversation_id
    AND user_belongs_to_tenant(auth.uid(), c.tenant_id)
  )
);

CREATE POLICY "Users can manage conversation tags"
ON public.conversation_tag_relations
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = conversation_id
    AND user_belongs_to_tenant(auth.uid(), c.tenant_id)
  )
);

-- Create contact_tag_relations table
CREATE TABLE IF NOT EXISTS public.contact_tag_relations (
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.conversation_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (contact_id, tag_id)
);

-- Enable RLS
ALTER TABLE public.contact_tag_relations ENABLE ROW LEVEL SECURITY;

-- RLS policies for contact_tag_relations
CREATE POLICY "Users can view contact tags"
ON public.contact_tag_relations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM contacts c
    WHERE c.id = contact_id
    AND user_belongs_to_tenant(auth.uid(), c.tenant_id)
  )
);

CREATE POLICY "Users can manage contact tags"
ON public.contact_tag_relations
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM contacts c
    WHERE c.id = contact_id
    AND user_belongs_to_tenant(auth.uid(), c.tenant_id)
  )
);

-- ============================================
-- FASE 5: Insert Default Tags
-- ============================================

-- Insert default immigration tags for all existing tenants
INSERT INTO public.conversation_tags (tenant_id, name, color, category)
SELECT 
  t.id as tenant_id,
  tags.name,
  tags.color,
  tags.category
FROM tenants t
CROSS JOIN (
  VALUES
    ('Visto de Trabalho', '#3B82F6', 'case_type'),
    ('Green Card', '#10B981', 'case_type'),
    ('Cidadania', '#8B5CF6', 'case_type'),
    ('Visto de Estudante', '#F59E0B', 'case_type'),
    ('Reunificação Familiar', '#EC4899', 'case_type'),
    ('Asilo', '#EF4444', 'case_type'),
    ('Consulta Inicial', '#6B7280', 'status'),
    ('Documentação', '#14B8A6', 'status'),
    ('Entrevista', '#F97316', 'status'),
    ('Urgente', '#DC2626', 'priority'),
    ('Aguardando Cliente', '#94A3B8', 'status'),
    ('Em Análise', '#0EA5E9', 'status')
) AS tags(name, color, category)
ON CONFLICT (tenant_id, name) DO NOTHING;

-- ============================================
-- FASE 6: Utility Functions
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_conversation_tags_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for conversation_tags
DROP TRIGGER IF EXISTS update_conversation_tags_timestamp ON public.conversation_tags;
CREATE TRIGGER update_conversation_tags_timestamp
BEFORE UPDATE ON public.conversation_tags
FOR EACH ROW
EXECUTE FUNCTION update_conversation_tags_updated_at();

-- ============================================
-- FASE 7: Enable Realtime for New Tables
-- ============================================

-- Enable realtime for conversation_tag_relations
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_tag_relations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.contact_tag_relations;

-- Update realtime for conversation_contexts to include new columns
ALTER TABLE public.conversation_contexts REPLICA IDENTITY FULL;