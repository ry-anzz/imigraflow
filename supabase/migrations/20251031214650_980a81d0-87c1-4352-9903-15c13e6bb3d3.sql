-- ========================================
-- TWILIO INTEGRATION MIGRATION
-- ========================================

-- 1. Criar tabela twilio_accounts
CREATE TABLE twilio_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  account_sid TEXT NOT NULL,
  auth_token_encrypted TEXT NOT NULL,
  
  whatsapp_number TEXT NOT NULL,
  friendly_name TEXT,
  
  status TEXT NOT NULL DEFAULT 'pending',
  webhook_verified BOOLEAN DEFAULT false,
  
  messaging_service_sid TEXT,
  last_webhook_received_at TIMESTAMPTZ,
  error_message TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  UNIQUE(tenant_id, whatsapp_number),
  UNIQUE(account_sid)
);

-- Indexes
CREATE INDEX idx_twilio_accounts_tenant_id ON twilio_accounts(tenant_id);
CREATE INDEX idx_twilio_accounts_whatsapp_number ON twilio_accounts(whatsapp_number);
CREATE INDEX idx_twilio_accounts_status ON twilio_accounts(status);

-- Trigger
CREATE TRIGGER update_twilio_accounts_updated_at
  BEFORE UPDATE ON twilio_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE twilio_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_twilio_accounts_all" ON twilio_accounts
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles 
      WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "atendente_twilio_accounts_select" ON twilio_accounts
  FOR SELECT USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
    )
  );

-- 2. Atualizar tabela messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_message_sid TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_status TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_error_code INTEGER;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_error_message TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_price DECIMAL(10, 4);
ALTER TABLE messages ADD COLUMN IF NOT EXISTS twilio_price_unit TEXT;

CREATE INDEX IF NOT EXISTS idx_messages_twilio_message_sid ON messages(twilio_message_sid);

-- 3. Atualizar tabela conversations
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS twilio_account_id UUID REFERENCES twilio_accounts(id);

CREATE INDEX IF NOT EXISTS idx_conversations_twilio_account_id ON conversations(twilio_account_id);

-- 4. Atualizar tabela contacts
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS whatsapp_id TEXT;

CREATE INDEX IF NOT EXISTS idx_contacts_whatsapp_id ON contacts(whatsapp_id);

-- 5. Comentários
COMMENT ON TABLE twilio_accounts IS 'Contas Twilio configuradas para cada tenant';
COMMENT ON COLUMN twilio_accounts.auth_token_encrypted IS 'Auth Token criptografado (em produção usar vault)';
COMMENT ON COLUMN twilio_accounts.whatsapp_number IS 'Número WhatsApp Business no formato +5511999999999';
COMMENT ON COLUMN twilio_accounts.status IS 'Status: pending, connected, disconnected, error';
COMMENT ON COLUMN messages.twilio_message_sid IS 'MessageSid único do Twilio (ex: SM1234...)';
COMMENT ON COLUMN messages.twilio_status IS 'Status: queued, sending, sent, delivered, read, failed';
COMMENT ON COLUMN contacts.whatsapp_id IS 'Número normalizado do WhatsApp sem + (ex: 5511999999999)';