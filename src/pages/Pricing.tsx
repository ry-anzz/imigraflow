import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Check, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";

const Pricing = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const plans = [
    {
      name: t('landing:pricing.starter.name'),
      description: t('landing:pricing.starter.description'),
      price: t('landing:pricing.starter.price'),
      features: [
        t('landing:pricing.starter.features.0'),
        t('landing:pricing.starter.features.1'),
        t('landing:pricing.starter.features.2'),
        t('landing:pricing.starter.features.3'),
      ],
      cta: t('landing:pricing.starter.cta'),
      popular: false,
    },
    {
      name: t('landing:pricing.professional.name'),
      description: t('landing:pricing.professional.description'),
      price: t('landing:pricing.professional.price'),
      features: [
        t('landing:pricing.professional.features.0'),
        t('landing:pricing.professional.features.1'),
        t('landing:pricing.professional.features.2'),
        t('landing:pricing.professional.features.3'),
        t('landing:pricing.professional.features.4'),
        t('landing:pricing.professional.features.5'),
      ],
      cta: t('landing:pricing.professional.cta'),
      popular: true,
    },
    {
      name: t('landing:pricing.enterprise.name'),
      description: t('landing:pricing.enterprise.description'),
      price: t('landing:pricing.enterprise.price'),
      features: [
        t('landing:pricing.enterprise.features.0'),
        t('landing:pricing.enterprise.features.1'),
        t('landing:pricing.enterprise.features.2'),
        t('landing:pricing.enterprise.features.3'),
        t('landing:pricing.enterprise.features.4'),
        t('landing:pricing.enterprise.features.5'),
      ],
      cta: t('landing:pricing.enterprise.cta'),
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <MessageSquare className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">AutoAtende</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/')}>Voltar</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 space-y-8 text-center">
        <Badge variant="secondary" className="mx-auto">Planos e Preços</Badge>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          Escolha o plano{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            ideal para você
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Comece grátis e escale conforme seu negócio cresce
        </p>
      </section>

      {/* Pricing Cards */}
      <section className="container py-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative ${plan.popular ? 'border-primary shadow-lg scale-105' : 'border-border'}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-accent">
                  Mais Popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  {plan.price !== "Personalizado" && <span className="text-muted-foreground">/mês</span>}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  variant={plan.popular ? "gradient" : "outline"}
                  onClick={() => navigate('/')}
                >
                  {plan.cta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="container py-16">
        <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
          <CardContent className="py-12 text-center space-y-6">
            <h2 className="text-3xl font-bold">Ainda tem dúvidas?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Confira nossa página de perguntas frequentes ou entre em contato com nossa equipe
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => navigate('/faq')}>
                Ver FAQ
              </Button>
              <Button variant="gradient" onClick={() => navigate('/')}>
                Começar Agora
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-secondary/30">
        <div className="container py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl">AutoAtende</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Atendimento inteligente com IA para WhatsApp
              </p>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2025 AutoAtende. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;
