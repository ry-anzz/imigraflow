import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface ConversationSummary {
  ai_summary: string | null;
  customer_objective: string | null;
  key_topics: string[] | null;
  sentiment: 'positive' | 'neutral' | 'negative' | null;
  summary_last_updated_at: string | null;
}

export const useConversationSummary = (conversationId: string | null) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['conversation-summary', conversationId],
    queryFn: async () => {
      if (!conversationId) return null;

      const { data, error } = await supabase
        .from('conversation_contexts')
        .select('ai_summary, customer_objective, key_topics, sentiment, summary_last_updated_at')
        .eq('conversation_id', conversationId)
        .maybeSingle();

      if (error) throw error;
      return data as ConversationSummary | null;
    },
    enabled: !!user && !!conversationId,
  });

  const regenerate = useMutation({
    mutationFn: async () => {
      if (!conversationId) throw new Error('No conversation selected');

      const { data, error } = await supabase.functions.invoke('generate-conversation-summary', {
        body: { conversationId }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-summary', conversationId] });
      toast.success('Resumo atualizado');
    },
    onError: (error: Error) => {
      console.error('Error generating summary:', error);
      toast.error('Erro ao gerar resumo');
    },
  });

  return {
    summary: query.data,
    isLoading: query.isLoading,
    regenerate,
    isRegenerating: regenerate.isPending,
  };
};
