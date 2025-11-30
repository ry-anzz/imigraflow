import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { RefreshCw, ChevronDown, Smile, Meh, Frown } from 'lucide-react';
import { useState } from 'react';

interface ConversationSummaryProps {
  objective: string | null;
  summary: string | null;
  topics: string[] | null;
  sentiment: 'positive' | 'neutral' | 'negative' | null;
  onRegenerate: () => void;
  isRegenerating?: boolean;
}

export const ConversationSummary = ({
  objective,
  summary,
  topics,
  sentiment,
  onRegenerate,
  isRegenerating = false,
}: ConversationSummaryProps) => {
  const [isOpen, setIsOpen] = useState(true);

  const getSentimentIcon = () => {
    switch (sentiment) {
      case 'positive':
        return <Smile className="h-4 w-4 text-green-500" />;
      case 'negative':
        return <Frown className="h-4 w-4 text-red-500" />;
      default:
        return <Meh className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSentimentLabel = () => {
    switch (sentiment) {
      case 'positive':
        return 'Positivo';
      case 'negative':
        return 'Negativo';
      default:
        return 'Neutro';
    }
  };

  return (
    <Card className="p-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium">Resumo do Atendimento</h3>
            {sentiment && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {getSentimentIcon()}
                <span>{getSentimentLabel()}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={onRegenerate}
              disabled={isRegenerating}
              title="Atualizar resumo"
            >
              <RefreshCw className={`h-3 w-3 ${isRegenerating ? 'animate-spin' : ''}`} />
            </Button>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        {objective && (
          <div className="mb-3">
            <p className="text-xs text-muted-foreground mb-1">Objetivo do Cliente</p>
            <p className="text-sm font-medium">{objective}</p>
          </div>
        )}

        <CollapsibleContent className="space-y-3">
          {summary && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Resumo</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{summary}</p>
            </div>
          )}

          {topics && topics.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">Tópicos Discutidos</p>
              <div className="flex flex-wrap gap-1">
                {topics.map((topic, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};
