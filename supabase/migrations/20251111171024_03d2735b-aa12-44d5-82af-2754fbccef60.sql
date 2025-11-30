-- Adicionar índice único case-insensitive no nome da empresa
-- Isso garante no nível do banco que não existam empresas com nomes idênticos
CREATE UNIQUE INDEX IF NOT EXISTS idx_tenants_name_lower 
ON public.tenants (LOWER(name));

-- Adicionar comentário explicativo
COMMENT ON INDEX idx_tenants_name_lower IS 
'Garante que não existam empresas com nomes idênticos (ignorando maiúsculas/minúsculas)';