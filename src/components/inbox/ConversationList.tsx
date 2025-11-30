import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Conversation } from "@/hooks/useConversations";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Bot, User } from "lucide-react";
import { ProviderBadge } from "./ProviderBadge";

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (conversation: Conversation) => void;
}

export const ConversationList = ({
  conversations,
  selectedId,
  onSelect,
}: ConversationListProps) => {
  const getInitials = (name: string | null, phone: string) => {
    if (name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
    }
    return phone.substring(0, 2);
  };

  const formatTime = (date: string | null) => {
    if (!date) return "";
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: ptBR,
    });
  };

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 p-4">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            onClick={() => onSelect(conversation)}
            className={cn(
              "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-accent",
              selectedId === conversation.id && "bg-accent",
              conversation.is_ai_active && "border-l-4 border-l-primary"
            )}
          >
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(
                    conversation.contact.name,
                    conversation.contact.phone_number
                  )}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <p className="font-medium text-sm truncate">
                      {conversation.contact.name ||
                        conversation.contact.phone_number}
                    </p>
                    <ProviderBadge provider={conversation.provider || 'twilio'} />
                    {conversation.is_ai_active ? (
                      <Badge variant="default" className="text-xs gap-1 flex-shrink-0">
                        <Bot className="h-3 w-3" />
                        IA
                      </Badge>
                    ) : conversation.assigned_profile ? (
                      <Badge variant="secondary" className="text-xs gap-1 flex-shrink-0">
                        <User className="h-3 w-3" />
                        {conversation.assigned_profile.full_name?.split(" ")[0] || "Atendente"}
                      </Badge>
                    ) : null}
                  </div>
                  {conversation.last_message_at && (
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {formatTime(conversation.last_message_at)}
                    </span>
                  )}
                </div>

                <p className="text-sm text-muted-foreground truncate mb-2">
                  {conversation.last_message || "Sem mensagens"}
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  {conversation.unread_count > 0 && (
                    <Badge variant="default" className="text-xs">
                      {conversation.unread_count}
                    </Badge>
                  )}

                  <Badge
                    variant={
                      conversation.status === "active"
                        ? "default"
                        : conversation.status === "pending"
                        ? "secondary"
                        : "outline"
                    }
                    className="text-xs"
                  >
                    {conversation.status === "active"
                      ? "Ativa"
                      : conversation.status === "pending"
                      ? "Pendente"
                      : "Fechada"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        ))}

        {conversations.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            Nenhuma conversa encontrada
          </div>
        )}
      </div>
    </ScrollArea>
  );
};
