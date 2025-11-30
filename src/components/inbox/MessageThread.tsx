import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/hooks/useMessages";
import { cn } from "@/lib/utils";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, User, Check, CheckCheck, Loader2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface MessageThreadProps {
  messages: Message[];
  isLoading: boolean;
}

const TwilioStatusIcon = ({ status, errorMessage }: { status?: string | null; errorMessage?: string | null }) => {
  if (!status) return null;

  switch (status) {
    case 'sending':
    case 'queued':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Loader2 className="h-3 w-3 text-muted-foreground animate-spin" />
            </TooltipTrigger>
            <TooltipContent>Enviando...</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case 'sent':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Check className="h-3 w-3 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>Enviada</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case 'delivered':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <CheckCheck className="h-3 w-3 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>Entregue</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case 'read':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <CheckCheck className="h-3 w-3 text-blue-500" />
            </TooltipTrigger>
            <TooltipContent>Lida</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case 'failed':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <AlertCircle className="h-3 w-3 text-destructive" />
            </TooltipTrigger>
            <TooltipContent>
              <p>Falha no envio</p>
              {errorMessage && <p className="text-xs">{errorMessage}</p>}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    default:
      return null;
  }
};

export const MessageThread = ({ messages, isLoading }: MessageThreadProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};

    messages.forEach((message) => {
      const dateKey = format(new Date(message.sent_at), "yyyy-MM-dd");
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(message);
    });

    return groups;
  };

  const formatDateHeader = (date: string) => {
    const messageDate = new Date(date);
    const today = new Date();

    if (isSameDay(messageDate, today)) {
      return "Hoje";
    }

    return format(messageDate, "dd 'de' MMMM", { locale: ptBR });
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-6 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={cn("flex", i % 2 === 0 ? "justify-end" : "")}>
            <Skeleton className="h-16 w-64" />
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Nenhuma mensagem ainda</p>
      </div>
    );
  }

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <ScrollArea className="flex-1" ref={scrollRef}>
      <div className="p-6 space-y-6">
        {Object.entries(groupedMessages).map(([date, dateMessages]) => (
          <div key={date} className="space-y-4">
            <div className="flex items-center justify-center">
              <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
                {formatDateHeader(date)}
              </span>
            </div>

            {dateMessages.map((message) => {
              const isCustomer = message.sender_type === "customer";
              const isAI = message.sender_type === "ai";

              return (
                <div
                  key={message.id}
                  className={cn("flex gap-2", !isCustomer && "justify-end")}
                >
                  {isCustomer && (
                    <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                  
                  <div
                    className={cn(
                      "max-w-[70%] rounded-lg p-3 space-y-1",
                      isCustomer
                        ? "bg-muted"
                        : isAI
                        ? "bg-primary/10 border border-primary/20"
                        : "bg-primary text-primary-foreground"
                    )}
                  >
                    {!isCustomer && (
                      <div className="flex items-center gap-2 mb-1">
                        {isAI ? (
                          <Badge variant="outline" className="text-xs gap-1">
                            <Bot className="h-3 w-3" />
                            IA
                          </Badge>
                        ) : (
                          message.sender_profile && (
                            <p className="text-xs font-medium opacity-80">
                              {message.sender_profile.full_name || "Atendente"}
                            </p>
                          )
                        )}
                      </div>
                    )}

                    <p className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </p>

                    <div className="flex items-center gap-1">
                      <p
                        className={cn(
                          "text-xs",
                          isCustomer
                            ? "text-muted-foreground"
                            : isAI
                            ? "text-muted-foreground"
                            : "opacity-70"
                        )}
                      >
                        {format(new Date(message.sent_at), "HH:mm")}
                      </p>
                      {!isCustomer && (message as any).twilio_status && (
                        <TwilioStatusIcon 
                          status={(message as any).twilio_status} 
                          errorMessage={(message as any).twilio_error_message}
                        />
                      )}
                    </div>
                  </div>

                  {isAI && (
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
