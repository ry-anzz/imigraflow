import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export const useMessages = (conversationId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Buscar mensagens (mantém igual)
  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("sent_at", { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!conversationId,
  });

  // --- AQUI ESTÁ A CORREÇÃO DO ENVIO ---
  const sendMessage = useMutation({
    mutationFn: async ({
      content,
      conversationId: convId,
      tenantId,
      mediaUrl,
    }: {
      content: string;
      conversationId: string;
      tenantId: string;
      mediaUrl?: string;
    }) => {
      if (!user) throw new Error("Usuário não autenticado");

      // 1. Salva no Banco (Para aparecer na tela imediatamente)
      const { data, error } = await supabase
        .from("messages")
        .insert([{
          conversation_id: convId,
          tenant_id: tenantId,
          sender_type: "agent",
          sender_id: user.id,
          content,
          media_url: mediaUrl || null,
          message_type: mediaUrl ? "image" : "text",
          provider: 'evolution',
          is_read: true 
        }])
        .select()
        .single();

      if (error) throw error;

      // 2. MANDA O COMANDO PARA O SEU ROBÔ LOCAL (O Pulo do Gato 🐱)
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;

        if (token) {
            console.log("Enviando comando para o robô local...");
            
            // Chama a API que criamos no Node.js
            const response = await fetch('http://localhost:3000/send-message', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ conversationId: convId, content, tenantId: tenantId })
            });

            if (!response.ok) {
                const err = await response.json();
                console.error("Erro no robô:", err);
                toast.error("Erro ao enviar no WhatsApp: " + (err.erro || err.message));
            }
        }
      } catch (e) {
        console.error("Falha ao conectar com o robô:", e);
        toast.error("O Robô parece estar desligado! Verifique o terminal.");
      }

      // 3. Atualiza a conversa (Última mensagem)
      await supabase
        .from("conversations")
        .update({
          last_message: content,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", convId);

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (error) => {
      console.error("Erro no envio:", error);
      toast.error("Erro ao salvar mensagem.");
    },
  });

  return { messages, isLoading, sendMessage };
};