-- Criar tabela de configurações da IA
CREATE TABLE public.ai_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE UNIQUE,
  
  -- Configurações básicas
  system_prompt TEXT NOT NULL DEFAULT 'You are a professional immigration assistant specialized in US immigration law. Be helpful, empathetic and professional.',
  language_detection_enabled BOOLEAN NOT NULL DEFAULT true,
  ask_name_on_first_contact BOOLEAN NOT NULL DEFAULT true,
  
  -- Informações do negócio
  business_name TEXT,
  business_description TEXT,
  services JSONB DEFAULT '[]'::jsonb,
  operating_hours JSONB DEFAULT '{"monday":"9-18","tuesday":"9-18","wednesday":"9-18","thursday":"9-18","friday":"9-18"}'::jsonb,
  
  -- Parâmetros do modelo
  temperature DECIMAL(2,1) DEFAULT 0.7 CHECK (temperature >= 0.0 AND temperature <= 1.0),
  max_tokens INTEGER DEFAULT 500 CHECK (max_tokens > 0),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Criar tabela de contexto de conversa
CREATE TABLE public.conversation_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE UNIQUE,
  
  -- Informações do cliente
  customer_name TEXT,
  customer_language TEXT,
  customer_case_type TEXT,
  customer_needs JSONB DEFAULT '[]'::jsonb,
  
  -- Histórico de interação
  questions_asked JSONB DEFAULT '[]'::jsonb,
  services_recommended JSONB DEFAULT '[]'::jsonb,
  appointment_suggested BOOLEAN DEFAULT false,
  
  -- Metadata
  first_interaction_at TIMESTAMPTZ,
  last_ai_response_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Criar tabela de agendamentos
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  
  -- Detalhes do agendamento
  scheduled_for TIMESTAMPTZ NOT NULL,
  service_type TEXT,
  notes TEXT,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'canceled', 'completed')),
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- RLS Policies para ai_configurations
CREATE POLICY "Users can view their tenant AI config"
  ON public.ai_configurations FOR SELECT
  USING (tenant_id = get_user_tenant_id(auth.uid()));

CREATE POLICY "Owners and admins can update AI config"
  ON public.ai_configurations FOR UPDATE
  USING (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR 
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

CREATE POLICY "Owners and admins can insert AI config"
  ON public.ai_configurations FOR INSERT
  WITH CHECK (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR 
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

-- RLS Policies para conversation_contexts
CREATE POLICY "Users can view contexts in their tenant"
  ON public.conversation_contexts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = conversation_contexts.conversation_id
      AND user_belongs_to_tenant(auth.uid(), conversations.tenant_id)
    )
  );

CREATE POLICY "Users can update contexts in their tenant"
  ON public.conversation_contexts FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = conversation_contexts.conversation_id
      AND user_belongs_to_tenant(auth.uid(), conversations.tenant_id)
    )
  );

CREATE POLICY "Users can insert contexts in their tenant"
  ON public.conversation_contexts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations
      WHERE conversations.id = conversation_contexts.conversation_id
      AND user_belongs_to_tenant(auth.uid(), conversations.tenant_id)
    )
  );

-- RLS Policies para appointments
CREATE POLICY "Users can view appointments in their tenant"
  ON public.appointments FOR SELECT
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can insert appointments in their tenant"
  ON public.appointments FOR INSERT
  WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Users can update appointments in their tenant"
  ON public.appointments FOR UPDATE
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Owners and admins can delete appointments"
  ON public.appointments FOR DELETE
  USING (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR 
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

-- Triggers para updated_at
CREATE TRIGGER update_ai_configurations_updated_at
  BEFORE UPDATE ON public.ai_configurations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_conversation_contexts_updated_at
  BEFORE UPDATE ON public.conversation_contexts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Criar índices para performance
CREATE INDEX idx_ai_configurations_tenant_id ON public.ai_configurations(tenant_id);
CREATE INDEX idx_conversation_contexts_conversation_id ON public.conversation_contexts(conversation_id);
CREATE INDEX idx_appointments_tenant_id ON public.appointments(tenant_id);
CREATE INDEX idx_appointments_scheduled_for ON public.appointments(scheduled_for);
CREATE INDEX idx_appointments_status ON public.appointments(status);

-- View para métricas de performance da IA
CREATE VIEW ai_performance_metrics AS
SELECT
  c.tenant_id,
  DATE(m.sent_at) as date,
  COUNT(*) FILTER (WHERE m.sender_type = 'ai') as ai_messages,
  COUNT(*) FILTER (WHERE m.sender_type = 'customer') as customer_messages,
  COUNT(DISTINCT m.conversation_id) as conversations_handled,
  AVG(
    EXTRACT(EPOCH FROM (
      SELECT MIN(m2.sent_at) - m.sent_at
      FROM messages m2
      WHERE m2.conversation_id = m.conversation_id
      AND m2.sender_type = 'ai'
      AND m2.sent_at > m.sent_at
    ))
  ) as avg_response_time_seconds
FROM messages m
JOIN conversations c ON c.id = m.conversation_id
WHERE m.sender_type IN ('ai', 'customer')
GROUP BY c.tenant_id, DATE(m.sent_at);