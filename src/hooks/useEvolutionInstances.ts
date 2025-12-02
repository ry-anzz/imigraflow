import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export interface WppInstance {
  id: string;
  instance_name: string;
  status: 'disconnected' | 'connecting' | 'connected';
  qr_code: string | null;
  phone_number: string | null;
  last_connected_at: string | null;
  webhook_configured: boolean;
  instance_id?: string;
  api_key?: string;
  qr_code_updated_at?: string;
  connection_state?: string;
  created_at?: string;
  updated_at?: string;
  tenant_id?: string;
}

export const useEvolutionInstances = () => {
  const queryClient = useQueryClient();

  // 1. Polling com Autenticação
  const query = useQuery({
    queryKey: ["wpp-local-status"],
    queryFn: async () => {
      try {
        // Pega o token atual
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;

        if (!token) return []; // Se não tiver logado, não busca nada

        // Envia o token no cabeçalho para identificar a empresa
        const response = await fetch('http://localhost:3000/status', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        const instance: WppInstance = {
          id: 'local-instance',
          tenant_id: 'local',
          instance_name: 'Imigraflow Bot',
          status: data.status === 'CONECTADO' ? 'connected' : 
                  data.status === 'QRCODE' ? 'connecting' : 'disconnected',
          qr_code: data.qrcode,
          phone_number: data.status === 'CONECTADO' ? 'Conectado' : null,
          last_connected_at: new Date().toISOString(),
          webhook_configured: true,
          api_key: 'local',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        return [instance];
      } catch (error) {
        // Silencia erro de conexão recusada (servidor desligado)
        return [];
      }
    },
    refetchInterval: 2000,
  });

  // 2. Iniciar com Autenticação
 const createInstance = useMutation({
    mutationFn: async (tenantId: string) => {
      // 1. PEGA O TOKEN
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token; // <--- ISSO É ESSENCIAL

      if (!token) throw new Error("Não autenticado");

      const response = await fetch('http://localhost:3000/iniciar', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // <--- ENVIANDO O CRACHÁ
        },
        body: JSON.stringify({ tenantId }) 
      });
      return response.json();
    },
    onSuccess: () => {
      toast.success("Solicitação enviada!");
      queryClient.invalidateQueries({ queryKey: ["wpp-local-status"] });
    },
    onError: (error: any) => {
      toast.error(`Erro: ${error.message}`);
    }
  });

  const checkStatus = useMutation({ mutationFn: async () => {} });
  const disconnectInstance = useMutation({ mutationFn: async () => {} });

  return {
    instances: query.data || [],
    isLoading: query.isLoading,
    error: query.error,
    createInstance,
    checkStatus,
    disconnectInstance,
  };
};  