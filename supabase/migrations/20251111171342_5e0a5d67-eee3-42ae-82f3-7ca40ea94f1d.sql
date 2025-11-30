-- Passo 1: Remover constraint de twilio_account_id da tabela conversations
ALTER TABLE conversations 
DROP CONSTRAINT IF EXISTS conversations_twilio_account_id_fkey;

-- Passo 2: Remover coluna twilio_account_id
ALTER TABLE conversations 
DROP COLUMN IF EXISTS twilio_account_id;

-- Passo 3: Adicionar constraint para garantir que provider seja sempre 'meta'
ALTER TABLE conversations 
ADD CONSTRAINT conversations_provider_meta_only 
CHECK (provider = 'meta');

-- Passo 4: Atualizar conversas existentes que usavam Twilio
UPDATE conversations 
SET provider = 'meta' 
WHERE provider = 'twilio' OR provider IS NULL;

-- Passo 5: Atualizar mensagens existentes que usavam Twilio
UPDATE messages 
SET provider = 'meta' 
WHERE provider = 'twilio' OR provider IS NULL;

-- Passo 6: Deletar tabela de contas Twilio
DROP TABLE IF EXISTS twilio_accounts CASCADE;