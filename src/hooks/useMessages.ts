import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";

export interface Message {
  id: string;
  conversation_id: string;
  sender_type: "customer" | "ai" | "agent";
  sender_id: string | null;
  content: string;
  media_url: string | null;
  message_type: "text" | "image" | "audio" | "video" | "document";
  is_read: boolean;
  sent_at: string;
  sender_profile?: {
    full_name: string | null;
  } | null;
}

export const useMessages = (conversationId: string | null) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      const { data, error } = await supabase
        .from("messages")
        .select(`
          *,
          sender_profile:profiles!messages_sender_id_fkey(full_name)
        `)
        .eq("conversation_id", conversationId)
        .order("sent_at", { ascending: true });

      if (error) throw error;
      return data as Message[];
    },
    enabled: !!conversationId && !!user,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!conversationId || !user) return;

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          query.refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, user, query]);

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
      const { data, error } = await supabase
        .from("messages")
        .insert([{
          conversation_id: convId,
          tenant_id: tenantId,
          sender_type: "agent",
          sender_id: user?.id || null,
          content,
          media_url: mediaUrl || null,
          message_type: mediaUrl ? "image" : "text",
          provider: 'evolution',
          twilio_status: "sending",
        }])
        .select()
        .single();

      if (error) throw error;

      await supabase
        .from("conversations")
        .update({
          last_message: content,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", convId);

      const { error: sendError } = await supabase.functions.invoke(
        'send-evolution-message',
        {
          body: {
            messageId: data.id,
            conversationId: convId,
            content,
            mediaUrl,
          }
        }
      );

      if (sendError) throw sendError;

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: () => {
      toast({
        title: "Erro ao enviar mensagem",
        description: "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    sendMessage,
  };
};
