import { useSubscription } from '@/hooks/useSubscription';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { differenceInDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const SubscriptionBanner = () => {
  const { data: subscription } = useSubscription();
  const navigate = useNavigate();

  const handleManageSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session');
      
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Error opening portal:', error);
      toast.error('Erro ao abrir portal de gerenciamento');
    }
  };

  if (!subscription) return null;

  // Past due payment
  if (subscription.status === 'past_due') {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Pagamento pendente</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            Seu pagamento está atrasado. Atualize sua forma de pagamento para evitar interrupção do serviço.
          </span>
          <Button size="sm" variant="outline" onClick={handleManageSubscription}>
            Atualizar Pagamento
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Trial ending soon
  if (subscription.status === 'trialing' && subscription.trial_ends_at) {
    const daysUntilTrialEnd = differenceInDays(
      new Date(subscription.trial_ends_at),
      new Date()
    );

    if (daysUntilTrialEnd <= 3 && daysUntilTrialEnd > 0) {
      return (
        <Alert className="mb-4">
          <Info className="h-4 w-4" />
          <AlertTitle>Trial acabando em {daysUntilTrialEnd} dias</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>
              Seu período de teste está chegando ao fim. Escolha um plano para continuar usando o sistema.
            </span>
            <Button size="sm" onClick={() => navigate('/dashboard/billing')}>
              Escolher Plano
            </Button>
          </AlertDescription>
        </Alert>
      );
    }
  }

  // Usage near limit
  const usagePercent =
    (subscription.current_month_conversations / subscription.monthly_conversation_limit) * 100;

  if (usagePercent >= 90 && usagePercent < 100) {
    return (
      <Alert className="mb-4">
        <Info className="h-4 w-4" />
        <AlertTitle>Limite de atendimentos quase atingido</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            Você já usou {subscription.current_month_conversations} de {subscription.monthly_conversation_limit} atendimentos este mês.
          </span>
          <Button size="sm" onClick={() => navigate('/dashboard/billing')}>
            Fazer Upgrade
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};
