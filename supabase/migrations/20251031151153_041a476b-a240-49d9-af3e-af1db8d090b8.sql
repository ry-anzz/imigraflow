-- Create custom types
CREATE TYPE conversation_status AS ENUM ('active', 'pending', 'closed');
CREATE TYPE sender_type AS ENUM ('customer', 'ai', 'agent');
CREATE TYPE message_type AS ENUM ('text', 'image', 'audio', 'video', 'document');

-- Create contacts table
CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  name TEXT,
  email TEXT,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_interaction_at TIMESTAMPTZ,
  UNIQUE(tenant_id, phone_number)
);

-- Create conversations table
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL,
  last_message TEXT,
  last_message_at TIMESTAMPTZ,
  status conversation_status NOT NULL DEFAULT 'active',
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_ai_active BOOLEAN NOT NULL DEFAULT true,
  unread_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create messages table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  sender_type sender_type NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  media_url TEXT,
  message_type message_type NOT NULL DEFAULT 'text',
  is_read BOOLEAN NOT NULL DEFAULT false,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_conversations_tenant_id ON public.conversations(tenant_id);
CREATE INDEX idx_conversations_contact_id ON public.conversations(contact_id);
CREATE INDEX idx_conversations_status ON public.conversations(status);
CREATE INDEX idx_conversations_last_message_at ON public.conversations(last_message_at DESC);
CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX idx_messages_tenant_id ON public.messages(tenant_id);
CREATE INDEX idx_messages_sent_at ON public.messages(sent_at DESC);

-- Enable RLS
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for contacts
CREATE POLICY "Users can view contacts in their tenant"
ON public.contacts FOR SELECT
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can insert contacts in their tenant"
ON public.contacts FOR INSERT
WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can update contacts in their tenant"
ON public.contacts FOR UPDATE
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Owners and admins can delete contacts"
ON public.contacts FOR DELETE
USING (
  has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR
  has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
);

-- RLS Policies for conversations
CREATE POLICY "Users can view conversations in their tenant"
ON public.conversations FOR SELECT
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can insert conversations in their tenant"
ON public.conversations FOR INSERT
WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can update conversations in their tenant"
ON public.conversations FOR UPDATE
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

-- RLS Policies for messages
CREATE POLICY "Users can view messages in their tenant"
ON public.messages FOR SELECT
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can insert messages in their tenant"
ON public.messages FOR INSERT
WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can update messages in their tenant"
ON public.messages FOR UPDATE
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

-- Triggers for updated_at
CREATE TRIGGER update_contacts_updated_at
BEFORE UPDATE ON public.contacts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at
BEFORE UPDATE ON public.conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;