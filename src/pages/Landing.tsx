import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { AuthDialog } from "@/components/AuthDialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Zap, TrendingUp, Clock, Users, BarChart3, CheckCircle2, Star, ArrowRight, Mail } from "lucide-react";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, { message: "Nome é obrigatório" }).max(100, { message: "Nome deve ter no máximo 100 caracteres" }),
  email: z.string().trim().email({ message: "Email inválido" }).max(255, { message: "Email deve ter no máximo 255 caracteres" }),
  message: z.string().trim().min(1, { message: "Mensagem é obrigatória" }).max(1000, { message: "Mensagem deve ter no máximo 1000 caracteres" })
});
const Landing = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [authOpen, setAuthOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const openSignup = () => {
    setIsLogin(false);
    setAuthOpen(true);
  };
  const openLogin = () => {
    setIsLogin(true);
    setAuthOpen(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const result = contactSchema.safeParse(contactForm);
    
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          errors[error.path[0].toString()] = error.message;
        }
      });
      setFormErrors(errors);
      return;
    }

    // Clear errors
    setFormErrors({});

    // Create mailto link with encoded parameters
    const subject = encodeURIComponent("Contato do Site - AutoAtende");
    const body = encodeURIComponent(
      `Nome: ${contactForm.name}\nEmail: ${contactForm.email}\n\nMensagem:\n${contactForm.message}`
    );
    const mailtoLink = `mailto:Support@imigraflow.com?subject=${subject}&body=${body}`;

    // Open email client
    window.location.href = mailtoLink;

    // Show success message
    toast({
      title: "Email preparado!",
      description: "Seu cliente de email será aberto para enviar a mensagem.",
    });

    // Reset form
    setContactForm({ name: "", email: "", message: "" });
  };
  return <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">AutoAtende</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={openLogin}>Login</Button>
            <Button variant="gradient" onClick={openSignup}>Começar Agora</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 space-y-8 text-center">
        <Badge variant="secondary" className="mx-auto">Automação Inteligente de Atendimento</Badge>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          Atendimento com IA que{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            vende enquanto você dorme
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Automatize 80% do seu atendimento no WhatsApp com IA que aprende sobre seu negócio.
          Aumente vendas, reduza custos e nunca perca um cliente.
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" variant="gradient" onClick={openSignup}>
            Começar Teste Grátis
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/funcionalidades')}>Ver Como Funciona</Button>
        </div>
      </section>

      {/* Antes vs Depois */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Antes vs Depois</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Sem AutoAtende
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-destructive mt-1" />
                <div>
                  <p className="font-medium">Tempo de resposta: 10 minutos</p>
                  <p className="text-sm text-muted-foreground">Clientes abandonam antes de comprar</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-destructive mt-1" />
                <div>
                  <p className="font-medium">60% das conversões perdidas</p>
                  <p className="text-sm text-muted-foreground">Fora do horário comercial</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-destructive mt-1" />
                <div>
                  <p className="font-medium">Custo: R$ 5.000/mês</p>
                  <p className="text-sm text-muted-foreground">2-3 atendentes em tempo integral</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                Com AutoAtende
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">Resposta instantânea 24/7</p>
                  <p className="text-sm text-muted-foreground">IA responde em menos de 3 segundos</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">+85% de conversões</p>
                  <p className="text-sm text-muted-foreground">Atendimento 24h aumenta vendas</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">Economia: R$ 4.200/mês</p>
                  <p className="text-sm text-muted-foreground">IA cuida de 100% dos atendimentos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Como Funciona */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Como Funciona em 3 Passos</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <CardTitle>Conecte seu WhatsApp</CardTitle>
              <CardDescription>Integração simples. Pronto em menos de 2 minutos.</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <CardTitle>Configure a IA</CardTitle>
              <CardDescription>
                Ensine a IA sobre seus produtos, preços e tom de voz da sua marca.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <CardTitle>Comece a Vender</CardTitle>
              <CardDescription>
                A IA atende seus clientes 24/7. Você só entra quando necessário.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Benefícios */}
      <section className="container py-16 bg-secondary/30 rounded-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">Por que Empresas Escolhem o AutoAtende</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[{
          icon: Zap,
          title: "Resposta Instantânea",
          desc: "IA responde em 3 segundos, 24/7"
        }, {
          icon: TrendingUp,
          title: "Aumento de 85% nas Vendas",
          desc: "Nunca perca um cliente por demora"
        }, {
          icon: Clock,
          title: "Economize 30h/semana",
          desc: "IA resolve 80% dos atendimentos"
        }, {
          icon: Users,
          title: "Transferência Inteligente",
          desc: "IA sabe quando chamar humano"
        }, {
          icon: BarChart3,
          title: "Relatórios Completos",
          desc: "Analise cada conversa e melhore"
        }, {
          icon: CheckCircle2,
          title: "Sem Instalação",
          desc: "Funciona direto no navegador"
        }].map((benefit, i) => <Card key={i}>
              <CardHeader>
                <benefit.icon className="h-10 w-10 text-primary mb-2" />
                <CardTitle className="text-lg">{benefit.title}</CardTitle>
                <CardDescription>{benefit.desc}</CardDescription>
              </CardHeader>
            </Card>)}
        </div>
      </section>

      {/* Depoimentos */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">O Que Nossos Clientes Dizem</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[{
          name: "João Silva",
          company: "Tech Solutions",
          rating: 5,
          text: "Aumentamos as vendas em 92% no primeiro mês. A IA é impressionante!"
        }, {
          name: "Maria Santos",
          company: "Loja da Moda",
          rating: 5,
          text: "Economizamos R$ 4.500/mês em atendentes. ROI em menos de 2 semanas."
        }, {
          name: "Carlos Oliveira",
          company: "Construtora Ômega",
          rating: 5,
          text: "Atendimento 24h transformou nosso negócio. Recomendo muito!"
        }].map((testimonial, i) => <Card key={i}>
              <CardHeader>
                <div className="flex items-center gap-1 mb-2">
                  {Array(testimonial.rating).fill(0).map((_, j) => <Star key={j} className="h-4 w-4 fill-primary text-primary" />)}
                </div>
                <CardDescription className="text-base italic">"{testimonial.text}"</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.company}</p>
              </CardContent>
            </Card>)}
        </div>
      </section>

      {/* Planos */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Planos e Preços</h2>
        <p className="text-center text-muted-foreground mb-12">Escolha o plano ideal para seu negócio</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[{
          name: "Small Business",
          price: "US$ 349.90",
          conversationLimit: 100,
          features: ["Até 100 atendimentos/mês", "IA básica para respostas", "Atendimento em +50 idiomas", "Recomendação de serviços", "Sem informação de preços", "7 dias de teste grátis*"]
        }, {
          name: "Professional",
          price: "US$ 499.90",
          conversationLimit: 500,
          popular: true,
          features: ["Até 500 atendimentos/mês", "IA avançada com aprendizado", "Auto-agendamento inteligente", "Atendimento em +50 idiomas", "Recomenda serviços", "Informa preços aos clientes", "Suporte prioritário"]
        }, {
          name: "Enterprise",
          price: "US$ 1.299.90",
          conversationLimit: 1500,
          features: ["Até 1.500 atendimentos/mês", "Todas as features dos outros planos", "IA personalizada para seu negócio", "Suporte 24/7 dedicado", "Treinamento personalizado", "API dedicada", "Relatórios avançados"]
        }].map((plan, i) => <Card key={i} className={plan.popular ? "border-primary shadow-elegant" : ""}>
              {plan.popular && <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-center py-2 rounded-t-lg font-semibold">
                  Mais Popular
                </div>}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <div className="text-4xl font-bold">
                  {plan.price}
                  <span className="text-lg font-normal text-muted-foreground">/mês</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((feature, j) => <li key={j} className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>)}
                </ul>
                <Button className="w-full" variant={plan.popular ? "gradient" : "outline"} onClick={openSignup}>
                  Começar Agora
                </Button>
              </CardContent>
            </Card>)}
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          * Trial de 7 dias disponível apenas para novos números de WhatsApp. Números já utilizados em teste não se qualificam para novo período gratuito.
        </p>
      </section>

      {/* FAQ */}
      <section className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Perguntas Frequentes</h2>
        <Accordion type="single" collapsible className="max-w-3xl mx-auto">
          <AccordionItem value="item-1">
            <AccordionTrigger>Como funciona o período de teste?</AccordionTrigger>
            <AccordionContent>
              Você tem 14 dias de teste grátis com acesso completo a todas as funcionalidades. 
              Não pedimos cartão de crédito para começar.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>A IA realmente entende meu negócio?</AccordionTrigger>
            <AccordionContent>
              Sim! Você configura a IA com informações sobre seus produtos, preços e tom de voz. 
              Ela aprende e melhora a cada conversa.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>Posso transferir conversas para atendente humano?</AccordionTrigger>
            <AccordionContent>
              Com certeza! A IA identifica quando precisa de ajuda humana e transfere automaticamente. 
              Você também pode assumir qualquer conversa manualmente.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-4">
            <AccordionTrigger>É seguro conectar meu WhatsApp?</AccordionTrigger>
            <AccordionContent>
              Totalmente seguro. Usamos a API oficial do WhatsApp Business e seguimos todas as 
              diretrizes de segurança. Seus dados são criptografados.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-5">
            <AccordionTrigger>Posso cancelar a qualquer momento?</AccordionTrigger>
            <AccordionContent>
              Sim, sem burocracia. Você pode cancelar sua assinatura a qualquer momento pelo 
              painel de controle.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-6">
            <AccordionTrigger>Quanto tempo leva para configurar?</AccordionTrigger>
            <AccordionContent>
              Em média 15 minutos. Conectar o WhatsApp leva 2 minutos via QR Code, e configurar 
              a IA é simples e intuitivo.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* CTA Final */}
      <section className="container py-24">
        <div className="bg-gradient-to-r from-primary to-accent rounded-3xl p-12 text-center text-primary-foreground">
          <h2 className="text-4xl font-bold mb-4">Pronto para Transformar seu Atendimento?</h2>
          <p className="text-xl mb-8 opacity-90">
            Junte-se a centenas de empresas que já automatizaram seu atendimento
          </p>
          <Button size="lg" variant="secondary" onClick={openSignup}>
            Começar Teste Grátis Agora
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Rodapé */}
      <footer className="border-t bg-secondary/30">
        <div className="container py-12">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl">AutoAtende</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">
                Atendimento inteligente com IA para WhatsApp
              </p>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Legal</h3>
                  <ul className="space-y-2 text-sm">
                    <li><a href="/termos" className="text-muted-foreground hover:text-foreground transition-colors">Termos de Serviço</a></li>
                    <li><a href="/privacidade" className="text-muted-foreground hover:text-foreground transition-colors">Política de Privacidade</a></li>
                  </ul>
                </div>
              </div>
            </div>
            
            {/* Contact Form */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Mail className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-lg">Entre em Contato</h3>
              </div>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Seu nome"
                    maxLength={100}
                    className={formErrors.name ? "border-destructive" : ""}
                  />
                  {formErrors.name && (
                    <p className="text-xs text-destructive mt-1">{formErrors.name}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="seu@email.com"
                    maxLength={255}
                    className={formErrors.email ? "border-destructive" : ""}
                  />
                  {formErrors.email && (
                    <p className="text-xs text-destructive mt-1">{formErrors.email}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="message">Mensagem</Label>
                  <Textarea
                    id="message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Como podemos ajudar?"
                    maxLength={1000}
                    rows={4}
                    className={formErrors.message ? "border-destructive" : ""}
                  />
                  {formErrors.message && (
                    <p className="text-xs text-destructive mt-1">{formErrors.message}</p>
                  )}
                </div>
                
                <Button type="submit" className="w-full">
                  Enviar Mensagem
                </Button>
              </form>
              <p className="text-xs text-muted-foreground mt-2">
                Ou envie um email diretamente para: <a href="mailto:Support@imigraflow.com" className="text-primary hover:underline">Support@imigraflow.com</a>
              </p>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2025 AutoAtende. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} isLogin={isLogin} setIsLogin={setIsLogin} />
    </div>;
};
export default Landing;