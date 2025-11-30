import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface ActionHistory {
  id: string;
  tenant_id: string;
  user_id: string | null;
  action_type: string;
  description: string;
  metadata: Record<string, any>;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string;
  };
}

export const useActionHistory = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['action-history'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('action_history' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Manually fetch profile data for each action
      const actionsWithProfiles = await Promise.all(
        (data || []).map(async (action: any) => {
          if (action.user_id) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name, email')
              .eq('id', action.user_id)
              .maybeSingle();
            
            return { ...action, profiles: profile };
          }
          return { ...action, profiles: null };
        })
      );

      return actionsWithProfiles as ActionHistory[];
    },
    enabled: !!user,
  });

  const deleteAction = useMutation({
    mutationFn: async (actionId: string) => {
      const { error } = await supabase
        .from('action_history' as any)
        .delete()
        .eq('id', actionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-history'] });
      toast.success('Ação removida do histórico');
    },
    onError: (error: Error) => {
      console.error('Error deleting action:', error);
      toast.error('Erro ao remover ação do histórico');
    },
  });

  const createAction = useMutation({
    mutationFn: async (params: {
      action_type: string;
      description: string;
      metadata?: Record<string, any>;
    }) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user?.id)
        .single();

      if (!profile) throw new Error('Profile not found');

      const { error } = await supabase
        .from('action_history' as any)
        .insert({
          tenant_id: profile.tenant_id,
          user_id: user?.id,
          action_type: params.action_type,
          description: params.description,
          metadata: params.metadata || {},
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-history'] });
    },
    onError: (error: Error) => {
      console.error('Error creating action history:', error);
    },
  });

  return {
    history: query.data || [],
    isLoading: query.isLoading,
    deleteAction,
    createAction,
  };
};
