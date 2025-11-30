import { useAIToggle } from "@/hooks/useAIToggle";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bot, User } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AIToggleProps {
  conversationId: string;
  isAIActive: boolean;
  assignedTo: string | null;
  currentUserId: string;
}

export const AIToggle = ({
  conversationId,
  isAIActive,
  assignedTo,
  currentUserId,
}: AIToggleProps) => {
  const toggleAI = useAIToggle();

  const isDisabled =
    toggleAI.isPending ||
    (assignedTo !== null && assignedTo !== currentUserId);

  const handleToggle = (checked: boolean) => {
    toggleAI.mutate({
      conversationId,
      enable: checked,
    });
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-card">
            {isAIActive ? (
              <Bot className="h-4 w-4 text-primary" />
            ) : (
              <User className="h-4 w-4 text-muted-foreground" />
            )}
            <div className="flex items-center gap-2">
              <Label
                htmlFor="ai-toggle"
                className="text-sm font-medium cursor-pointer"
              >
                {isAIActive ? "IA Ativa" : "Manual"}
              </Label>
              <Switch
                id="ai-toggle"
                checked={isAIActive}
                onCheckedChange={handleToggle}
                disabled={isDisabled}
              />
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          {isDisabled && assignedTo !== currentUserId ? (
            <p>Conversa atribuída a outro usuário</p>
          ) : (
            <p>
              {isAIActive
                ? "Desativar IA e assumir atendimento"
                : "Ativar IA para responder automaticamente"}
            </p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
