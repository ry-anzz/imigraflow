import { useEffect } from 'react';
import { useSubscription } from './useSubscription';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { differenceInDays } from 'date-fns';

export const useSubscriptionAlerts = () => {
  const { data: subscription } = useSubscription();
  const navigate = useNavigate();

  useEffect(() => {
    if (!subscription) return;

    // Usage limit alerts
    const usagePercent =
      (subscription.current_month_conversations / subscription.monthly_conversation_limit) * 100;

    if (usagePercent >= 100) {
      toast.error('Limite de atendimentos atingido!', {
        description: 'Faça upgrade para continuar atendendo.',
        action: {
          label: 'Upgrade',
          onClick: () => navigate('/dashboard/billing'),
        },
      });
    } else if (usagePercent >= 80 && usagePercent < 100) {
      toast.warning('Atenção: 80% do limite usado', {
        description: 'Considere fazer upgrade antes do fim do ciclo.',
      });
    }

    // Payment alerts
    if (subscription.status === 'past_due') {
      const daysUntilEnd = differenceInDays(
        new Date(subscription.current_period_end),
        new Date()
      );

      toast.error('Pagamento pendente!', {
        description: `Atualize sua forma de pagamento. ${daysUntilEnd} dias restantes.`,
        action: {
          label: 'Gerenciar',
          onClick: () => navigate('/dashboard/billing'),
        },
      });
    }

    // Trial ending soon
    if (subscription.status === 'trialing' && subscription.trial_ends_at) {
      const daysUntilTrialEnd = differenceInDays(
        new Date(subscription.trial_ends_at),
        new Date()
      );

      if (daysUntilTrialEnd <= 3 && daysUntilTrialEnd > 0) {
        toast.info('Trial acabando em breve', {
          description: `Seu período de teste termina em ${daysUntilTrialEnd} dias.`,
          action: {
            label: 'Escolher Plano',
            onClick: () => navigate('/dashboard/billing'),
          },
        });
      }
    }
  }, [subscription, navigate]);
};
