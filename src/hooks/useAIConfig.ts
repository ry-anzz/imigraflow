import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface AIConfigRow {
  id: string;
  tenant_id: string;
  system_prompt: string;
  language_detection_enabled: boolean;
  ask_name_on_first_contact: boolean;
  business_name: string | null;
  business_description: string | null;
  services: any;
  operating_hours: any;
  temperature: number;
  max_tokens: number;
  created_at: string;
  updated_at: string;
}

export interface AIConfig {
  id: string;
  tenant_id: string;
  system_prompt: string;
  language_detection_enabled: boolean;
  ask_name_on_first_contact: boolean;
  business_name: string | null;
  business_description: string | null;
  services: Service[];
  operating_hours: Record<string, string>;
  temperature: number;
  max_tokens: number;
}

export const useAIConfig = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["ai-config"],
    queryFn: async () => {
      const { data: userRole } = await supabase
        .from("user_roles")
        .select("tenant_id")
        .eq("user_id", user?.id)
        .single();

      if (!userRole) throw new Error("No tenant found");

      const { data, error } = await supabase
        .from("ai_configurations")
        .select("*")
        .eq("tenant_id", userRole.tenant_id)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;

      return {
        ...data,
        services: Array.isArray(data.services) ? data.services : [],
        operating_hours: data.operating_hours as Record<string, string>,
      } as unknown as AIConfig;
    },
    enabled: !!user,
  });

  const createOrUpdate = useMutation({
    mutationFn: async (config: Partial<AIConfig>) => {
      const { data: userRole } = await supabase
        .from("user_roles")
        .select("tenant_id")
        .eq("user_id", user?.id)
        .single();

      if (!userRole) throw new Error("No tenant found");

      const existingConfig = query.data;

      // Convert to database format
      const dbConfig: any = {
        ...config,
        services: config.services || [],
        operating_hours: config.operating_hours || {},
      };

      if (existingConfig) {
        const { data, error } = await supabase
          .from("ai_configurations")
          .update(dbConfig)
          .eq("tenant_id", userRole.tenant_id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from("ai_configurations")
          .insert({
            tenant_id: userRole.tenant_id,
            ...dbConfig,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-config"] });
      toast({
        title: "Configuração salva",
        description: "As configurações da IA foram atualizadas com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao salvar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    config: query.data,
    isLoading: query.isLoading,
    error: query.error,
    saveConfig: createOrUpdate.mutate,
    isSaving: createOrUpdate.isPending,
  };
};
