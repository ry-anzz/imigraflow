import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

interface ToggleAIParams {
  conversationId: string;
  enable: boolean;
}

export const useAIToggle = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ conversationId, enable }: ToggleAIParams) => {
      if (!user) throw new Error("Usuário não autenticado");

      // Check current conversation state
      const { data: conversation } = await supabase
        .from("conversations")
        .select("assigned_to, is_ai_active")
        .eq("id", conversationId)
        .single();

      // Don't allow disabling AI if assigned to another user
      if (
        !enable &&
        conversation?.assigned_to &&
        conversation.assigned_to !== user.id
      ) {
        throw new Error("Conversa atribuída a outro usuário");
      }

      const updates = enable
        ? { is_ai_active: true, assigned_to: null }
        : { is_ai_active: false, assigned_to: user.id };

      const { error } = await supabase
        .from("conversations")
        .update(updates)
        .eq("id", conversationId);

      if (error) throw error;

      return { conversationId, enable };
    },
    onSuccess: (data) => {
      toast({
        title: data.enable ? "IA Ativada" : "IA Desativada",
        description: data.enable
          ? "A IA assumiu o atendimento desta conversa."
          : "Você assumiu o atendimento desta conversa.",
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao alternar modo",
        description: error.message || "Tente novamente.",
        variant: "destructive",
      });
    },
  });
};
