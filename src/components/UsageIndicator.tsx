import { useSubscription } from '@/hooks/useSubscription';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export const UsageIndicator = () => {
  const { data: subscription, isLoading } = useSubscription();
  const navigate = useNavigate();

  if (isLoading || !subscription) return null;

  const usagePercent =
    (subscription.current_month_conversations / subscription.monthly_conversation_limit) * 100;

  const isNearLimit = usagePercent >= 80;
  const isOverLimit = usagePercent >= 100;

  return (
    <div className="flex items-center gap-2">
      <Badge
        variant={isOverLimit ? 'destructive' : isNearLimit ? 'secondary' : 'outline'}
        className="cursor-pointer"
        onClick={() => navigate('/dashboard/billing')}
      >
        <TrendingUp className="mr-1 h-3 w-3" />
        {subscription.current_month_conversations} / {subscription.monthly_conversation_limit} atendimentos
      </Badge>
      {isOverLimit && (
        <Button size="sm" variant="destructive" onClick={() => navigate('/dashboard/billing')}>
          Fazer Upgrade
        </Button>
      )}
      {isNearLimit && !isOverLimit && (
        <Button size="sm" variant="outline" onClick={() => navigate('/dashboard/billing')}>
          Ver Planos
        </Button>
      )}
    </div>
  );
};
