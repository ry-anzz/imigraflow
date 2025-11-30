-- Add vault support for new Twilio tokens
-- Add a new column to store vault secret IDs for encrypted tokens
ALTER TABLE public.twilio_accounts 
ADD COLUMN IF NOT EXISTS auth_token_vault_id uuid;