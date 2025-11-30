import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface EvolutionInstance {
  id: string;
  tenant_id: string;
  instance_name: string;
  instance_id: string | null;
  api_key: string;
  phone_number: string | null;
  display_name: string | null;
  status: 'disconnected' | 'connecting' | 'connected';
  qr_code: string | null;
  qr_code_updated_at: string | null;
  webhook_configured: boolean;
  last_connected_at: string | null;
  connection_state: string | null;
  created_at: string;
  updated_at: string;
}

export const useEvolutionInstances = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["evolution-instances"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("evolution_instances")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as EvolutionInstance[];
    },
    enabled: !!user,
    refetchInterval: 5000,
  });

  const createInstance = useMutation({
    mutationFn: async (tenantId: string) => {
      const instanceName = `tenant-${tenantId.slice(0, 8)}-${Date.now()}`;

      const { data, error } = await supabase.functions.invoke(
        'create-evolution-instance',
        { body: { tenantId, instanceName } }
      );

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evolution-instances"] });
      toast({
        title: "Instância criada!",
        description: "Escaneie o QR code para conectar seu WhatsApp.",
      });
    },
    onError: (error: any) => {
      console.error('Error creating instance:', error);
      const errorMessage = error?.message || 
                          error?.error?.message || 
                          'Erro desconhecido ao criar instância';
      
      toast({
        title: "Erro ao criar instância",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const checkStatus = useMutation({
    mutationFn: async (instanceId: string) => {
      const { data, error } = await supabase.functions.invoke(
        'check-evolution-status',
        { body: { instanceId } }
      );

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evolution-instances"] });
    },
  });

  const disconnectInstance = useMutation({
    mutationFn: async (instanceId: string) => {
      const { error } = await supabase.functions.invoke(
        'disconnect-evolution-instance',
        { body: { instanceId } }
      );

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["evolution-instances"] });
      toast({
        title: "Instância removida",
        description: "WhatsApp desconectado com sucesso.",
      });
    },
  });

  return {
    instances: query.data,
    isLoading: query.isLoading,
    error: query.error,
    createInstance,
    checkStatus,
    disconnectInstance,
  };
};
