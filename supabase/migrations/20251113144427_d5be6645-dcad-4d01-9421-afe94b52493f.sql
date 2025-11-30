-- Create action_history table for tracking company actions
CREATE TABLE IF NOT EXISTS public.action_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create index for faster queries
CREATE INDEX idx_action_history_tenant_id ON public.action_history(tenant_id);
CREATE INDEX idx_action_history_created_at ON public.action_history(created_at DESC);

-- Enable RLS
ALTER TABLE public.action_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view history in their tenant"
  ON public.action_history
  FOR SELECT
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can insert history in their tenant"
  ON public.action_history
  FOR INSERT
  WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can delete history in their tenant"
  ON public.action_history
  FOR DELETE
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));