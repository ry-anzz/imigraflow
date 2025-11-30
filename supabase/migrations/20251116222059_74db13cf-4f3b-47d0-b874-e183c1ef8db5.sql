-- Criar tabela evolution_instances
CREATE TABLE evolution_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  
  -- Credenciais Evolution API
  instance_name TEXT NOT NULL UNIQUE,
  instance_id TEXT,
  api_key TEXT NOT NULL,
  
  -- Informações da conexão
  phone_number TEXT,
  display_name TEXT,
  status TEXT NOT NULL DEFAULT 'disconnected',
  
  -- QR Code
  qr_code TEXT,
  qr_code_updated_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadados
  webhook_configured BOOLEAN DEFAULT false,
  last_connected_at TIMESTAMP WITH TIME ZONE,
  last_webhook_received_at TIMESTAMP WITH TIME ZONE,
  connection_state TEXT,
  error_message TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_evolution_instances_tenant_id ON evolution_instances(tenant_id);
CREATE INDEX idx_evolution_instances_instance_name ON evolution_instances(instance_name);

-- RLS Policies
ALTER TABLE evolution_instances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their tenant instances"
  ON evolution_instances FOR SELECT
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Admins can manage instances"
  ON evolution_instances FOR ALL
  USING (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR 
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

-- Atualizar tabela conversations
ALTER TABLE conversations 
  ADD COLUMN IF NOT EXISTS evolution_instance_id UUID REFERENCES evolution_instances(id);

CREATE INDEX idx_conversations_evolution_instance ON conversations(evolution_instance_id);

-- Atualizar tabela messages
ALTER TABLE messages 
  ADD COLUMN IF NOT EXISTS evolution_message_id TEXT,
  ADD COLUMN IF NOT EXISTS evolution_instance_name TEXT;

CREATE INDEX idx_messages_evolution_message_id ON messages(evolution_message_id);

-- Criar tabela de webhook logs
CREATE TABLE evolution_webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE evolution_webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role only"
  ON evolution_webhook_logs FOR ALL
  USING (false);