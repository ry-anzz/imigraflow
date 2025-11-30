import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useTeamMembers } from "@/hooks/useTeamMembers";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";

interface TransferDialogProps {
  conversationId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TransferDialog = ({
  conversationId,
  open,
  onOpenChange,
}: TransferDialogProps) => {
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const { data: teamMembers, isLoading: loadingMembers } = useTeamMembers();
  const queryClient = useQueryClient();

  const transferMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from("conversations")
        .update({
          assigned_to: userId,
          is_ai_active: false,
        })
        .eq("id", conversationId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Conversa transferida",
        description: "A conversa foi transferida com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      onOpenChange(false);
      setSelectedUserId("");
    },
    onError: () => {
      toast({
        title: "Erro ao transferir",
        description: "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const handleTransfer = () => {
    if (selectedUserId) {
      transferMutation.mutate(selectedUserId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transferir Conversa</DialogTitle>
          <DialogDescription>
            Selecione o atendente para quem deseja transferir esta conversa.
          </DialogDescription>
        </DialogHeader>

        {loadingMembers ? (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um atendente" />
              </SelectTrigger>
              <SelectContent>
                {teamMembers?.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {member.full_name?.[0]?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start">
                        <span className="text-sm font-medium">
                          {member.full_name || "Sem nome"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {member.email}
                        </span>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={transferMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleTransfer}
            disabled={
              !selectedUserId ||
              transferMutation.isPending ||
              loadingMembers
            }
          >
            {transferMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Transferindo...
              </>
            ) : (
              "Transferir"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
