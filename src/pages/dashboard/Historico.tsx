import { useActionHistory } from "@/hooks/useActionHistory";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Clock, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

const actionTypeLabels: Record<string, string> = {
  conversation_created: "Nova conversa",
  conversation_closed: "Conversa fechada",
  conversation_transferred: "Conversa transferida",
  conversation_returned_to_ai: "Conversa devolvida para IA",
  contact_created: "Novo contato",
  contact_updated: "Contato atualizado",
  message_sent: "Mensagem enviada",
  ai_config_updated: "Configuração IA atualizada",
  user_invited: "Usuário convidado",
  meta_account_connected: "Conta Meta conectada",
};

const actionTypeColors: Record<string, string> = {
  conversation_created: "bg-green-500/10 text-green-700 dark:text-green-300",
  conversation_closed: "bg-gray-500/10 text-gray-700 dark:text-gray-300",
  conversation_transferred: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  conversation_returned_to_ai: "bg-purple-500/10 text-purple-700 dark:text-purple-300",
  contact_created: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  contact_updated: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-300",
  message_sent: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  ai_config_updated: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  user_invited: "bg-pink-500/10 text-pink-700 dark:text-pink-300",
  meta_account_connected: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

export default function Historico() {
  const { history, isLoading, deleteAction } = useActionHistory();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <div className="text-muted-foreground">Carregando histórico...</div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] space-y-4">
        <Clock className="h-16 w-16 text-muted-foreground" />
        <div className="text-center">
          <h3 className="text-lg font-semibold">Nenhuma ação registrada</h3>
          <p className="text-sm text-muted-foreground">
            O histórico de ações da sua empresa aparecerá aqui
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Histórico de Ações</h1>
        <p className="text-muted-foreground mt-2">
          Visualize todas as ações realizadas na sua empresa
        </p>
      </div>

      <ScrollArea className="h-[calc(100vh-14rem)]">
        <div className="space-y-4 pr-4">
          {history.map((action) => (
            <Card key={action.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          actionTypeColors[action.action_type] ||
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {actionTypeLabels[action.action_type] || action.action_type}
                      </span>
                    </div>
                    <CardTitle className="text-base">
                      {action.description}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 mt-2">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(action.created_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </span>
                      {action.profiles && (
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {action.profiles.full_name || action.profiles.email}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remover ação do histórico?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação não pode ser desfeita. A ação será permanentemente
                          removida do histórico.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteAction.mutate(action.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Remover
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              {action.metadata && Object.keys(action.metadata).length > 0 && (
                <CardContent>
                  <details className="text-xs text-muted-foreground">
                    <summary className="cursor-pointer hover:text-foreground">
                      Ver detalhes
                    </summary>
                    <pre className="mt-2 p-2 bg-muted rounded overflow-auto">
                      {JSON.stringify(action.metadata, null, 2)}
                    </pre>
                  </details>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
