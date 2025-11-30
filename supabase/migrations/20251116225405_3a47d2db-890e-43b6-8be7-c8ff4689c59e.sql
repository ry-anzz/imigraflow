-- Adicionar coluna evolution_customer_id à tabela tenants para armazenar o Customer ID da Evolution API Cloud
ALTER TABLE public.tenants
ADD COLUMN evolution_customer_id TEXT;

-- Comentário explicativo
COMMENT ON COLUMN public.tenants.evolution_customer_id IS 'Customer ID da Evolution API Cloud necessário para criar instâncias via API';