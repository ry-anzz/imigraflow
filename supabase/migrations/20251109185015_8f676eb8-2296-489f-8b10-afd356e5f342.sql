-- Add provider enum type
CREATE TYPE message_provider AS ENUM ('twilio', 'meta');

-- Add provider column to conversations
ALTER TABLE conversations 
ADD COLUMN provider message_provider DEFAULT 'twilio' NOT NULL;

-- Add Meta-specific columns to messages
ALTER TABLE messages
ADD COLUMN provider message_provider DEFAULT 'twilio' NOT NULL,
ADD COLUMN meta_message_id text,
ADD COLUMN meta_waba_id text;

-- Create meta_business_accounts table
CREATE TABLE meta_business_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  waba_id text NOT NULL,
  business_name text,
  phone_number_id text NOT NULL,
  display_phone_number text NOT NULL,
  access_token_vault_id uuid,
  token_expires_at timestamp with time zone,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'connected', 'error', 'expired')),
  config_id text,
  error_message text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  UNIQUE(tenant_id, waba_id)
);

-- Create meta_webhook_events table for logging
CREATE TABLE meta_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  meta_account_id uuid REFERENCES meta_business_accounts(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  raw_payload jsonb NOT NULL,
  processed boolean DEFAULT false NOT NULL,
  processed_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE meta_business_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_webhook_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for meta_business_accounts
CREATE POLICY "Users can view meta accounts in their tenant"
  ON meta_business_accounts FOR SELECT
  USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "Admins can manage meta accounts"
  ON meta_business_accounts FOR ALL
  USING (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

-- RLS Policies for meta_webhook_events
CREATE POLICY "Admins can view webhook events"
  ON meta_webhook_events FOR SELECT
  USING (
    has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role) OR
    has_role_in_tenant(auth.uid(), tenant_id, 'admin'::app_role)
  );

-- Create indexes for performance
CREATE INDEX idx_messages_meta_message_id ON messages(meta_message_id) WHERE meta_message_id IS NOT NULL;
CREATE INDEX idx_messages_provider ON messages(provider);
CREATE INDEX idx_conversations_provider ON conversations(provider);
CREATE INDEX idx_meta_webhook_events_processed ON meta_webhook_events(processed, created_at);
CREATE INDEX idx_meta_business_accounts_tenant ON meta_business_accounts(tenant_id);

-- Update trigger for meta_business_accounts
CREATE TRIGGER update_meta_business_accounts_updated_at
  BEFORE UPDATE ON meta_business_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();