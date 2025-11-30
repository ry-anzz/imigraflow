import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscription } from '@/hooks/useSubscription';
import { useInvoices } from '@/hooks/useInvoices';
import { useUpdateSubscription } from '@/hooks/useUpdateSubscription';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Check, TrendingUp, AlertTriangle, CreditCard, Calendar, Download, FileText, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

const plans = [
  {
    id: 'small_business',
    name: 'Small Business',
    price: 349.90,
    conversationLimit: 100,
    features: [
      'Até 100 atendimentos/mês',
      'IA básica para respostas',
      'Atendimento em +50 idiomas',
      'Recomendação de serviços',
      'Sem informação de preços',
    ],
    stripe_price_id: 'price_small_business_monthly',
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 499.90,
    conversationLimit: 500,
    popular: true,
    features: [
      'Até 500 atendimentos/mês',
      'IA avançada com aprendizado',
      'Auto-agendamento inteligente',
      'Atendimento em +50 idiomas',
      'Recomenda serviços',
      'Informa preços aos clientes',
      'Suporte prioritário',
    ],
    stripe_price_id: 'price_professional_monthly',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 1299.90,
    conversationLimit: 1500,
    features: [
      'Até 1.500 atendimentos/mês',
      'Todas as features dos outros planos',
      'IA personalizada para seu negócio',
      'Suporte 24/7 dedicado',
      'Treinamento personalizado',
      'API dedicada',
      'Relatórios avançados',
    ],
    stripe_price_id: 'price_enterprise_monthly',
  },
];

export default function Billing() {
  const navigate = useNavigate();
  const { data: subscription, isLoading } = useSubscription();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const updateSubscription = useUpdateSubscription();
  const [upgradingToPlan, setUpgradingToPlan] = useState<string | null>(null);
  const [downgradePlan, setDowngradePlan] = useState<{ priceId: string; name: string } | null>(null);

  const usagePercent = subscription
    ? (subscription.current_month_conversations / subscription.monthly_conversation_limit) * 100
    : 0;

  const isNearLimit = usagePercent >= 80;
  const isOverLimit = usagePercent >= 100;

  const currentPlan = plans.find((p) => p.id === subscription?.plan_type);
  const isTrialing = subscription?.status === 'trialing';

  const handleUpgrade = async (priceId: string, planName: string) => {
    try {
      setUpgradingToPlan(planName);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Você precisa estar logado');
        return;
      }

      const { data: userRole } = await supabase
        .from('user_roles')
        .select('tenant_id')
        .eq('user_id', user.id)
        .single();

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          priceId,
          tenantId: userRole?.tenant_id,
          successUrl: `${window.location.origin}/dashboard/billing?success=true`,
          cancelUrl: `${window.location.origin}/dashboard/billing?canceled=true`,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setUpgradingToPlan(null);
    }
  };

  const handleDowngrade = async (priceId: string, planName: string) => {
    setDowngradePlan({ priceId, name: planName });
  };

  const confirmDowngrade = async () => {
    if (!downgradePlan) return;

    try {
      await updateSubscription.mutateAsync(downgradePlan.priceId);
      setDowngradePlan(null);
    } catch (error) {
      console.error('Error downgrading:', error);
    }
  };

  const handleManageSubscription = async () => {
    try {
      if (!subscription?.stripe_customer_id) {
        toast.error('Assinatura não encontrada');
        return;
      }

      const { data, error } = await supabase.functions.invoke('create-portal-session', {
        body: {
          customerId: subscription.stripe_customer_id,
          returnUrl: `${window.location.origin}/dashboard/billing`,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast.error('Erro ao abrir portal de gerenciamento');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const suggestedPlan =
    subscription?.plan_type === 'small_business' && isNearLimit
      ? plans.find((p) => p.id === 'professional')
      : subscription?.plan_type === 'professional' && isNearLimit
      ? plans.find((p) => p.id === 'enterprise')
      : null;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Assinatura e Faturamento</h1>
        <p className="text-muted-foreground">Gerencie seu plano e uso de atendimentos</p>
      </div>

      {/* Current Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Plano Atual: {currentPlan?.name}
                {isTrialing && <Badge variant="secondary">Trial - 7 dias</Badge>}
                {subscription?.status === 'active' && <Badge variant="default">Ativo</Badge>}
                {subscription?.status === 'past_due' && <Badge variant="destructive">Pagamento Pendente</Badge>}
              </CardTitle>
              <CardDescription>
                Renovação em {subscription && format(new Date(subscription.current_period_end), 'dd/MM/yyyy')}
              </CardDescription>
            </div>
            {subscription?.stripe_customer_id && (
              <Button variant="outline" onClick={handleManageSubscription}>
                <CreditCard className="mr-2 h-4 w-4" />
                Gerenciar Assinatura
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Usage Alert */}
          {isOverLimit && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Limite atingido!</strong> Você usou todos os {subscription?.monthly_conversation_limit}{' '}
                atendimentos do mês. Faça upgrade para continuar atendendo.
              </AlertDescription>
            </Alert>
          )}

          {isNearLimit && !isOverLimit && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Atenção:</strong> Você já usou {Math.round(usagePercent)}% dos seus atendimentos mensais.
              </AlertDescription>
            </Alert>
          )}

          {/* Usage Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uso de Atendimentos</span>
              <span className="font-medium">
                {subscription?.current_month_conversations} / {subscription?.monthly_conversation_limit}
              </span>
            </div>
            <Progress value={usagePercent} className={isOverLimit ? 'bg-destructive' : ''} />
          </div>

          {/* Plan Features */}
          <div className="pt-4">
            <h3 className="font-semibold mb-2">Features do seu plano:</h3>
            <ul className="space-y-1">
              <li className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-primary" />
                Atendimento em +50 idiomas
              </li>
              {subscription?.has_advanced_ai && (
                <li className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  IA Avançada
                </li>
              )}
              {subscription?.has_auto_scheduling && (
                <li className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  Auto-agendamento
                </li>
              )}
              {subscription?.has_pricing_info && (
                <li className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  Informação de preços
                </li>
              )}
              {subscription?.has_priority_support && (
                <li className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary" />
                  Suporte 24/7 prioritário
                </li>
              )}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Suggested Plan */}
      {suggestedPlan && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recomendamos: Upgrade para {suggestedPlan.name}
            </CardTitle>
            <CardDescription>
              +{suggestedPlan.conversationLimit - (currentPlan?.conversationLimit || 0)} atendimentos por apenas US${' '}
              {(suggestedPlan.price - (currentPlan?.price || 0)).toFixed(2)} a mais
              <br />
              <Badge variant="secondary" className="mt-2">
                Menor custo por atendimento
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              onClick={() => handleUpgrade(suggestedPlan.stripe_price_id, suggestedPlan.name)}
              disabled={!!upgradingToPlan}
            >
              {upgradingToPlan === suggestedPlan.name ? 'Processando...' : 'Fazer Upgrade Agora'}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Plans Comparison */}
      <Tabs defaultValue="plans" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="plans">Planos Disponíveis</TabsTrigger>
          <TabsTrigger value="usage">Histórico de Uso</TabsTrigger>
          <TabsTrigger value="invoices">Faturas</TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-4">
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = plan.id === subscription?.plan_type;
              const isUpgrade =
                plans.findIndex((p) => p.id === subscription?.plan_type) < plans.findIndex((p) => p.id === plan.id);

              return (
                <Card key={plan.id} className={isCurrent ? 'border-primary' : ''}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{plan.name}</CardTitle>
                      {plan.popular && <Badge>Mais Popular</Badge>}
                      {isCurrent && <Badge variant="secondary">Atual</Badge>}
                    </div>
                    <CardDescription>
                      <span className="text-3xl font-bold">US$ {plan.price.toFixed(2)}</span>
                      <span className="text-muted-foreground">/mês</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    {isCurrent ? (
                      <Button variant="outline" className="w-full" disabled>
                        Plano Atual
                      </Button>
                    ) : isUpgrade ? (
                      <Button
                        className="w-full"
                        onClick={() => handleUpgrade(plan.stripe_price_id, plan.name)}
                        disabled={!!upgradingToPlan}
                      >
                        {upgradingToPlan === plan.name ? 'Processando...' : 'Fazer Upgrade'}
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleDowngrade(plan.stripe_price_id, plan.name)}
                        disabled={updateSubscription.isPending}
                      >
                        {updateSubscription.isPending ? 'Processando...' : 'Fazer Downgrade'}
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Uso do Mês Atual
              </CardTitle>
              <CardDescription>
                Período: {subscription && format(new Date(subscription.current_period_start), 'dd/MM/yyyy')} até{' '}
                {subscription && format(new Date(subscription.current_period_end), 'dd/MM/yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Total de Atendimentos</p>
                    <p className="text-2xl font-bold">{subscription?.current_month_conversations}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Limite do Plano</p>
                    <p className="text-2xl font-bold">{subscription?.monthly_conversation_limit}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Disponível</p>
                    <p className="text-2xl font-bold">
                      {(subscription?.monthly_conversation_limit || 0) - (subscription?.current_month_conversations || 0)}
                    </p>
                  </div>
                </div>

                <Alert>
                  <AlertDescription>
                    O contador de atendimentos é resetado automaticamente no início de cada período de faturamento.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Histórico de Faturas
              </CardTitle>
              <CardDescription>
                Visualize e baixe suas faturas anteriores
              </CardDescription>
            </CardHeader>
            <CardContent>
              {invoicesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                      <Skeleton className="h-9 w-28" />
                    </div>
                  ))}
                </div>
              ) : invoices && invoices.length > 0 ? (
                <div className="space-y-3">
                  {invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div>
                        <p className="font-medium">{format(new Date(invoice.date), 'dd/MM/yyyy')}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant={
                              invoice.status === 'paid'
                                ? 'default'
                                : invoice.status === 'open'
                                ? 'secondary'
                                : 'destructive'
                            }
                          >
                            {invoice.status === 'paid'
                              ? 'Pago'
                              : invoice.status === 'open'
                              ? 'Em aberto'
                              : 'Falhou'}
                          </Badge>
                          {invoice.number && (
                            <span className="text-xs text-muted-foreground">#{invoice.number}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            {invoice.currency} ${invoice.amount.toFixed(2)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {invoice.pdf_url && (
                            <Button size="sm" variant="outline" asChild>
                              <a href={invoice.pdf_url} target="_blank" rel="noopener noreferrer">
                                <Download className="h-4 w-4 mr-1" />
                                PDF
                              </a>
                            </Button>
                          )}
                          {invoice.hosted_url && (
                            <Button size="sm" variant="ghost" asChild>
                              <a href={invoice.hosted_url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Alert>
                  <AlertDescription>Nenhuma fatura encontrada ainda.</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Downgrade Confirmation Dialog */}
      <AlertDialog open={!!downgradePlan} onOpenChange={(open) => !open && setDowngradePlan(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Downgrade</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a fazer downgrade para o plano <strong>{downgradePlan?.name}</strong>.
              <br />
              <br />
              <strong>Importante:</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>A mudança será aplicada no próximo ciclo de faturamento</li>
                <li>
                  Você manterá acesso ao plano atual até{' '}
                  {subscription && format(new Date(subscription.current_period_end), 'dd/MM/yyyy')}
                </li>
                <li>O valor será ajustado proporcionalmente (crédito ou débito)</li>
              </ul>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDowngrade}>Confirmar Downgrade</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
