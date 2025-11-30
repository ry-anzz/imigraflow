import { useConversationSummary } from "@/hooks/useConversationSummary";
import { ConversationSummary } from "./ConversationSummary";
import { Skeleton } from "@/components/ui/skeleton";

interface ConversationSummaryWrapperProps {
  conversationId: string;
}

export const ConversationSummaryWrapper = ({
  conversationId,
}: ConversationSummaryWrapperProps) => {
  const { summary, isLoading, regenerate, isRegenerating } = useConversationSummary(conversationId);

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="text-sm text-muted-foreground p-4 border rounded-lg">
        Sem resumo disponível. O resumo será gerado automaticamente durante a conversa.
      </div>
    );
  }

  return (
    <ConversationSummary
      objective={summary.customer_objective}
      summary={summary.ai_summary}
      topics={summary.key_topics}
      sentiment={summary.sentiment as 'positive' | 'neutral' | 'negative' | null}
      onRegenerate={() => regenerate.mutate()}
      isRegenerating={isRegenerating}
    />
  );
};
