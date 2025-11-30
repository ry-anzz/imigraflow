import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Zap, Clock, BarChart3, Users, Shield, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";

const Features = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const steps = [
    {
      number: "01",
      icon: <MessageSquare className="h-12 w-12 text-primary" />,
      title: t('landing:how_it_works.steps.0.title'),
      description: t('landing:how_it_works.steps.0.description'),
    },
    {
      number: "02",
      icon: <Shield className="h-12 w-12 text-primary" />,
      title: t('landing:how_it_works.steps.1.title'),
      description: t('landing:how_it_works.steps.1.description'),
    },
    {
      number: "03",
      icon: <Zap className="h-12 w-12 text-primary" />,
      title: t('landing:how_it_works.steps.2.title'),
      description: t('landing:how_it_works.steps.2.description'),
    },
  ];

  const benefits = [
    {
      icon: <Zap className="h-8 w-8 text-primary" />,
      title: t('landing:benefits.items.0.title'),
      description: t('landing:benefits.items.0.description'),
    },
    {
      icon: <Clock className="h-8 w-8 text-primary" />,
      title: t('landing:benefits.items.1.title'),
      description: t('landing:benefits.items.1.description'),
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-primary" />,
      title: t('landing:benefits.items.2.title'),
      description: t('landing:benefits.items.2.description'),
    },
    {
      icon: <Users className="h-8 w-8 text-primary" />,
      title: t('landing:benefits.items.3.title'),
      description: t('landing:benefits.items.3.description'),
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
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          {t('landing:how_it_works.title')}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t('landing:how_it_works.subtitle')}
        </p>
      </section>

      {/* Step by Step Process */}
      <section className="container py-16">
        <div className="max-w-4xl mx-auto space-y-12">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connection Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-[50px] top-[120px] w-0.5 h-24 bg-gradient-to-b from-primary to-primary/20 hidden md:block" />
              )}
              
              <Card className="border-primary/20 hover:border-primary/50 transition-all hover:shadow-lg">
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    {/* Number Badge */}
                    <div className="flex-shrink-0">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                          <span className="text-3xl font-bold text-primary-foreground">{step.number}</span>
                        </div>
                        <div className="absolute -bottom-2 -right-2">
                          {step.icon}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{step.title}</h3>
                        <p className="text-muted-foreground text-lg">{step.description}</p>
                      </div>
                      
                      {/* Progress Indicator */}
                      <div className="flex items-center gap-2 text-sm text-primary">
                        <CheckCircle2 className="h-5 w-5" />
                        <span className="font-medium">
                          {index === 0 && "Integração rápida e segura"}
                          {index === 1 && "Configuração personalizada"}
                          {index === 2 && "Atendimento automático 24/7"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container py-16 bg-gradient-to-b from-secondary/20 to-background">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">{t('landing:benefits.title')}</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {benefits.map((benefit, index) => (
            <Card key={index} className="border-primary/20 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="mb-4">{benefit.icon}</div>
                <CardTitle>{benefit.title}</CardTitle>
                <CardDescription className="text-base">{benefit.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="p-12 text-center space-y-6">
            <h2 className="text-4xl font-bold">{t('landing:final_cta.title')}</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('landing:final_cta.subtitle')}
            </p>
            <Button size="lg" onClick={() => navigate('/auth')} className="gap-2">
              {t('landing:final_cta.cta')}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-background/95">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <span className="font-bold">AutoAtende</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 AutoAtende. {t('landing:footer.rights')}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Features;
