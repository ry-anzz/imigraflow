import { useState } from "react";
import { Conversation } from "@/hooks/useConversations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Phone, Mail, MessageSquare, Bot, Users } from "lucide-react";
import { TransferDialog } from "./TransferDialog";
import { ConversationSummaryWrapper } from "./ConversationSummaryWrapper";
import { TagManager } from "./TagManager";
import { ProviderBadge } from "./ProviderBadge";

interface ContactPanelProps {
  conversation: Conversation | null;
  onClose?: () => void;
}

export const ContactPanel = ({
  conversation,
  onClose,
}: ContactPanelProps) => {
  const [showTransferDialog, setShowTransferDialog] = useState(false);

  if (!conversation) {
    return (
      <Card className="h-full">
        <CardContent className="flex items-center justify-center h-full">
          <p className="text-muted-foreground text-sm">
            Selecione uma conversa para ver os detalhes
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Informações</CardTitle>
          <ProviderBadge provider={conversation.provider || 'twilio'} size="md" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Contact Info */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <User className="h-4 w-4" />
            Contato
          </h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Nome:</span>
              <span className="text-sm font-medium">
                {conversation.contact.name || "Não informado"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3 w-3 text-muted-foreground" />
              <span className="text-sm">
                {conversation.contact.phone_number}
              </span>
            </div>
            {conversation.contact.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3 text-muted-foreground" />
                <span className="text-sm">{conversation.contact.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Attendance Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Status do Atendimento
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Modo:</span>
              <Badge variant={conversation.is_ai_active ? "default" : "secondary"}>
                {conversation.is_ai_active ? (
                  <>
                    <Bot className="h-3 w-3 mr-1" />
                    IA Ativa
                  </>
                ) : (
                  <>
                    <User className="h-3 w-3 mr-1" />
                    Manual
                  </>
                )}
              </Badge>
            </div>
            {conversation.assigned_profile && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Atendente:
                </span>
                <span className="text-sm font-medium">
                  {conversation.assigned_profile.full_name || "Sem nome"}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge variant="outline" className="capitalize">
                {conversation.status === "active" && "Ativo"}
                {conversation.status === "pending" && "Pendente"}
                {conversation.status === "closed" && "Fechado"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Tags</h4>
          <TagManager conversationId={conversation.id} />
        </div>

        {/* AI Summary */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold">Resumo da Conversa</h4>
          <ConversationSummaryWrapper conversationId={conversation.id} />
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowTransferDialog(true)}
          >
            <Users className="h-4 w-4 mr-2" />
            Transferir Conversa
          </Button>
          {onClose && (
            <Button
              variant="destructive"
              className="w-full"
              onClick={onClose}
            >
              Fechar Conversa
            </Button>
          )}
        </div>
      </CardContent>

      <TransferDialog
        conversationId={conversation.id}
        open={showTransferDialog}
        onOpenChange={setShowTransferDialog}
      />
    </Card>
  );
};
