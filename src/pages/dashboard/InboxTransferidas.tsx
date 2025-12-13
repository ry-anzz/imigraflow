import { useState } from "react";
import { useConversations, Conversation } from "@/hooks/useConversations";
import { useMessages } from "@/hooks/useMessages";
import { ConversationList } from "@/components/inbox/ConversationList";
import { MessageThread } from "@/components/inbox/MessageThread";
import { MessageInput } from "@/components/inbox/MessageInput";
import { ContactPanel } from "@/components/inbox/ContactPanel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowLeftRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function InboxTransferidas() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);

  const { data: conversations, isLoading } = useConversations({
    isTransferred: true,
    search,
  });

  const {
    messages,
    isLoading: messagesLoading,
    sendMessage,
  } = useMessages(selectedConversation?.id || null);

  const handleSendMessage = async (content: string) => {
    if (!selectedConversation || !user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("tenant_id")
      .eq("id", user.id)
      .single();

    if (!profile) return;

    sendMessage.mutate({
      content,
      conversationId: selectedConversation.id,
      tenantId: profile.tenant_id,
    });
  };

  const handleReturnToAI = async () => {
    if (!selectedConversation) return;

    const { error } = await supabase
      .from("conversations")
      .update({
        is_ai_active: true,
        assigned_to: null,
      })
      .eq("id", selectedConversation.id);

    if (error) {
      toast({
        title: "Erro ao devolver para IA",
        description: "Tente novamente.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Conversa devolvida",
        description: "A conversa voltou para o atendimento da IA.",
      });
      setSelectedConversation(null);
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }
  };

  const handleClose = async () => {
    if (!selectedConversation) return;

    const { error } = await supabase
      .from("conversations")
      .update({
        status: "closed",
      })
      .eq("id", selectedConversation.id);

    if (error) {
      toast({
        title: "Erro ao fechar conversa",
        description: "Tente novamente.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Conversa fechada",
        description: "A conversa foi finalizada.",
      });
      setSelectedConversation(null);
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-4 p-2 md:p-0">
      {/* Lista de Conversas */}
      <div className="w-full md:w-80 border rounded-lg flex flex-col bg-card order-1 md:order-none">
        <div className="p-4 border-b space-y-4">
          <h2 className="font-semibold text-lg">Conversas Transferidas</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar conversas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        ) : (
          <ConversationList
            conversations={conversations || []}
            selectedId={selectedConversation?.id || null}
            onSelect={setSelectedConversation}
          />
        )}
      </div>

      {/* Thread de Mensagens */}
      <div className="flex-1 border rounded-lg flex flex-col bg-card order-3 md:order-none">
        {selectedConversation ? (
          <>
            <div className="p-4 border-b space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">
                    {selectedConversation.contact.name ||
                      selectedConversation.contact.phone_number}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedConversation.contact.phone_number}
                  </p>
                </div>
                <Button
                  onClick={handleReturnToAI}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Devolver para IA
                </Button>
              </div>
            </div>

            <MessageThread
              messages={messages}
              isLoading={messagesLoading}
              conversationId={selectedConversation.id}
            />

            <MessageInput
              onSend={handleSendMessage}
              disabled={sendMessage.isPending}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground text-center px-4">
              Selecione uma conversa para começar
            </p>
          </div>
        )}
      </div>

      {/* Painel de Informações */}
      <div className="w-full md:w-80 order-2 md:order-none">
        <ContactPanel
          conversation={selectedConversation}
          onClose={handleClose}
        />
      </div>
    </div>
  );
}
