import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { AuthDialog } from "@/components/AuthDialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  MessageSquare,
  Zap,
  TrendingUp,
  Clock,
  Users,
  BarChart3,
  CheckCircle2,
  Star,
  ArrowRight,
  Mail,
  XCircle,
  Menu,
  X,
  Globe2,
  FileCheck,
  Plane, // Ícone de avião para dar contexto
} from "lucide-react";
import { z } from "zod";
import { ModeToggle } from "@/components/mode-toggle";

const LOGO_LIGHT_PATH = "/logo.png";
const LOGO_DARK_PATH = "/logo-dark.png";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório").max(100),
  email: z.string().trim().email("Email inválido").max(255),
  message: z.string().trim().min(1, "Mensagem é obrigatória").max(1000),
});

const Landing = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [authOpen, setAuthOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const openSignup = () => {
    setIsLogin(false);
    setAuthOpen(true);
    setIsMobileMenuOpen(false);
  };
  const openLogin = () => {
    setIsLogin(true);
    setAuthOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = contactSchema.safeParse(contactForm);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((error) => {
        if (error.path[0]) errors[error.path[0].toString()] = error.message;
      });
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const subject = encodeURIComponent("Interesse ImigraFlow - Escritório de Imigração");
    const body = encodeURIComponent(
      `Nome: ${contactForm.name}\nEmail: ${contactForm.email}\n\nMensagem:\n${contactForm.message}`
    );
    const mailtoLink = `mailto:Support@imigraflow.com?subject=${subject}&body=${body}`;
    window.location.href = mailtoLink;

    toast({
      title: "Solicitação enviada!",
      description: "Um especialista em automação jurídica entrará em contato.",
    });
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      
      {/* HEADER */}
      <header className="border-b border-primary/10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 transition-colors duration-300">
        <div className="container flex h-16 items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <img 
              src={LOGO_LIGHT_PATH} 
              alt="Logo ImigraFlow" 
              className="h-12 w-auto object-contain dark:hidden" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <img 
              src={LOGO_DARK_PATH} 
              alt="Logo ImigraFlow" 
              className="h-12 w-auto object-contain hidden dark:block" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          
          </div>

          <div className="hidden md:flex items-center gap-4">
            <ModeToggle />
            <Button 
              variant="ghost" 
              onClick={openLogin} 
              className="text-[#110a2d] dark:text-[#F5F0FF] hover:bg-[#5877d6]/10 dark:hover:bg-[#5877d6]/20"
            >
              Login
            </Button>
            <Button 
              className="bg-[#5877d6] hover:bg-[#4562b5] text-white shadow-md shadow-indigo-200 dark:shadow-none" 
              onClick={openSignup}
            >
              Testar Grátis
            </Button>
          </div>

          <div className="flex md:hidden items-center gap-4">
            <ModeToggle />
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-[#110a2d] dark:text-[#F5F0FF] p-2"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-primary/10 p-4 shadow-lg flex flex-col gap-4 animate-in slide-in-from-top-5 z-50">
            <Button 
              variant="ghost" 
              onClick={openLogin} 
              className="w-full justify-center text-[#110a2d] dark:text-[#F5F0FF] hover:bg-[#5877d6]/10"
            >
              Login
            </Button>
            <Button 
              className="w-full bg-[#5877d6] hover:bg-[#4562b5] text-white" 
              onClick={openSignup}
            >
              Testar Grátis
            </Button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="container py-24 px-4 space-y-8 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#5877d6]/10 rounded-full blur-[120px] -z-10" />
        
        <Badge variant="secondary" className="mx-auto bg-[#110a2d]/5 dark:bg-[#F5F0FF]/10 text-[#110a2d] dark:text-[#F5F0FF] border-[#5877d6]/20 py-1.5 px-4 flex items-center gap-2 w-fit">
          ✨ Automação Inteligente de Atendimento para Imigração
        </Badge>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-[#110a2d] dark:text-[#F5F0FF]">
          A Nova Era dos Serviços de Imigração  <br className="hidden md:block"/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5877d6] to-[#110a2d] dark:to-[#9ca3af]">
          Começa Aqui.
          </span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
         A Imigraflow nasce para eliminar espera e lentidão, colocando inteligência e velocidade no
ponto mais decisivo: o primeiro contato. Porque quem responde primeiro, fecha primeiro. A IA te ajuda, 24 horas por dia.

</p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
          <Button size="lg" className="text-lg px-8 py-6 bg-[#5877d6] hover:bg-[#4562b5] text-white border-0 shadow-xl shadow-[#5877d6]/20 dark:shadow-none transition-all hover:scale-105" onClick={openSignup}>
            Automatizar Meu Escritório
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-lg px-8 py-6 border-[#5877d6]/30 text-[#110a2d] dark:text-[#F5F0FF] hover:bg-[#5877d6]/5 dark:hover:bg-[#5877d6]/20 bg-transparent"
            onClick={() => navigate("/funcionalidades")}
          >
            Ver Demonstração
          </Button>
        </div>
      </section>

      {/* ANTES VS DEPOIS */}
      <section className="container py-20 px-4">
        <h2 className="text-3xl font-bold text-center mb-12 text-[#110a2d] dark:text-[#F5F0FF]">
          A Realidade dos Escritórios de Visto
        </h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Card Ruim */}
          <Card className="border-red-100 bg-red-50/50 dark:bg-red-900/10 dark:border-red-900/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <XCircle className="h-6 w-6" />
                Sem ImigraFlow
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { icon: Users, title: "Leads Curiosos", desc: "Sua equipe perde horas respondendo 'como morar fora' para pessoas sem perfil." },
                { icon: Clock, title: "Fuso Horário", desc: "Clientes na Europa/EUA mandam mensagem de madrugada e ficam sem resposta." },
                { icon: MessageSquare, title: "Barreira Linguística", desc: "Dificuldade e custo alto para atender estrangeiros que não falam português." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white/60 dark:bg-black/20 shadow-sm">
                  <item.icon className="h-6 w-6 text-red-500 mt-1" />
                  <div>
                    <p className="font-bold text-[#110a2d] dark:text-[#F5F0FF]">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Card Bom */}
          <Card className="border-[#5877d6]/30 bg-[#5877d6]/5 dark:bg-[#5877d6]/10 relative overflow-hidden shadow-2xl shadow-[#5877d6]/10 dark:shadow-none">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#5877d6]/10 blur-3xl rounded-full translate-x-10 -translate-y-10"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#5877d6] dark:text-[#8ba2ee]">
                <CheckCircle2 className="h-6 w-6" />
                Com ImigraFlow
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { icon: FileCheck, title: "Triagem de Elegibilidade", desc: "A IA entrevista o lead sobre profissão, idade e objetivos antes de passar para o humano." },
                { icon: Globe2, title: "Atendimento Global", desc: "Atenda em Inglês, Espanhol, Francês ou Mandarim automaticamente." },
                { icon: Zap, title: "Venda de Consultoria", desc: "A IA qualifica e já agenda a consulta paga no calendário do advogado." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-black/40 shadow-sm border border-[#5877d6]/10 dark:border-[#5877d6]/20">
                  <item.icon className="h-6 w-6 text-[#5877d6] mt-1" />
                  <div>
                    <p className="font-bold text-[#110a2d] dark:text-[#F5F0FF]">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Como Funciona */}
      <section className="container py-20 px-4 bg-white/50 dark:bg-black/20">
        <h2 className="text-3xl font-bold text-center mb-16 text-[#110a2d] dark:text-[#F5F0FF]">
          Fluxo de Aprovação Acelerado
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "1", title: "Conecte o WhatsApp", desc: "Integre o número do seu escritório em segundos. Seguro e oficial." },
            { step: "2", title: "Defina os Critérios", desc: "Configure a IA com as regras de Visto (EB2-NIW, Cidadania Italiana, Golden Visa, etc)." },
            { step: "3", title: "Receba Leads Prontos", desc: "A IA faz a triagem inicial e entrega apenas os candidatos elegíveis para seus advogados." }
          ].map((item, i) => (
            <Card key={i} className="relative border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-white dark:bg-card">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#5877d6] flex items-center justify-center text-white font-bold text-xl shadow-lg ring-4 ring-[#F5F0FF] dark:ring-background">
                {item.step}
              </div>
              <CardHeader className="pt-12 text-center">
                <CardTitle className="mb-2 text-[#110a2d] dark:text-[#F5F0FF]">{item.title}</CardTitle>
                <CardDescription className="text-base">
                  {item.desc}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* PLANOS */}
      <section className="container py-24 px-4">
        <h2 className="text-4xl font-bold text-center mb-4 text-[#110a2d] dark:text-[#F5F0FF]">Planos para Assessorias</h2>
        <p className="text-center text-muted-foreground mb-16 max-w-2xl mx-auto">
          Tecnologia jurídica acessível para consultores independentes e grandes escritórios.
        </p>
        <div className="grid md:grid-cols-3 gap-8 items-start">
          {[
            { 
              name: "Consultor", 
              price: "R$ 297", 
              features: ["100 triagens/mês", "IA Treinada em Vistos Básicos", "Horário Comercial", "Suporte por Email"] 
            },
            { 
              name: "Escritório", 
              price: "R$ 697", 
              popular: true, 
              features: ["1.000 triagens/mês", "IA Multilíngue (GPT-4)", "Atendimento 24/7", "Agendamento Automático", "Suporte Prioritário"] 
            },
            { 
              name: "Global Firm", 
              price: "R$ 1.497", 
              features: ["Triagens Ilimitadas", "IA Personalizada por País", "Múltiplos Números (BR/US/EU)", "Integração com CRM Jurídico", "Gerente de Conta"] 
            },
          ].map((plan, i) => (
            <Card
              key={i}
              className={`relative flex flex-col ${
                plan.popular 
                  ? "border-[#5877d6] shadow-2xl scale-105 z-10 bg-white dark:bg-card" 
                  : "border-border shadow-md bg-white/60 dark:bg-card/60 mt-4"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#5877d6] text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                  Recomendado
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl text-[#110a2d] dark:text-[#F5F0FF]">{plan.name}</CardTitle>
                <div className="text-4xl font-bold mt-2 text-[#110a2d] dark:text-[#F5F0FF]">
                  {plan.price}
                  <span className="text-base font-normal text-muted-foreground">/mês</span>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-6 pt-4">
                <ul className="space-y-3">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className={`h-5 w-5 ${plan.popular ? "text-[#5877d6]" : "text-muted-foreground"}`} />
                      <span className="text-muted-foreground dark:text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="p-6 pt-0 mt-auto">
                <Button
                  className={`w-full ${plan.popular ? 'bg-[#5877d6] hover:bg-[#4562b5] text-white' : ''}`}
                  variant={plan.popular ? "default" : "outline"}
                  onClick={openSignup}
                >
                  Começar Agora
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Final */}
      <section className="container py-20 px-4">
        <div className="bg-[#110a2d] dark:bg-[#1a1040] rounded-3xl p-8 md:p-12 text-center text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#5877d6]/30 blur-[80px] rounded-full"></div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Pare de perder tempo com leads desqualificados
            </h2>
            <p className="text-xl mb-8 text-gray-300 max-w-2xl mx-auto">
              Teste a tecnologia que já processou mais de 10.000 pré-análises de visto. 7 dias grátis.
            </p>
            <Button size="lg" className="bg-[#5877d6] hover:bg-[#4562b5] text-white font-bold text-lg px-10 py-6 h-auto border-0 shadow-lg" onClick={openSignup}>
              Criar Conta Grátis
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t bg-white dark:bg-background">
        <div className="container py-16 px-4">
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <img src={LOGO_LIGHT_PATH} alt="Logo" className="h-8 w-auto grayscale opacity-80 dark:hidden" />
                <img src={LOGO_DARK_PATH} alt="Logo" className="h-8 w-auto grayscale opacity-80 hidden dark:block" />
             
              </div>
              <p className="text-muted-foreground mb-6 max-w-sm">
                Automação especializada para advogados, despachantes e consultores de imigração.
              </p>
            </div>

            {/* FORMULÁRIO */}
            <div className="bg-[#F5F0FF] dark:bg-card p-8 rounded-2xl shadow-sm border border-[#5877d6]/10 dark:border-border">
              <div className="flex items-center gap-2 mb-6">
                <Mail className="h-5 w-5 text-[#5877d6]" />
                <h3 className="font-semibold text-lg text-[#110a2d] dark:text-[#F5F0FF]">Fale com nosso time</h3>
              </div>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Seu nome"
                      className={`bg-white dark:bg-background ${formErrors.name ? "border-destructive" : "border-[#5877d6]/20"}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Corporativo</Label>
                    <Input
                      id="email"
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="adv@imigracao.com"
                      className={`bg-white dark:bg-background ${formErrors.email ? "border-destructive" : "border-[#5877d6]/20"}`}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Como podemos ajudar?</Label>
                  <Textarea
                    id="message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Quero automatizar triagem de vistos..."
                    rows={3}
                    className={`bg-white dark:bg-background ${formErrors.message ? "border-destructive" : "border-[#5877d6]/20"}`}
                  />
                </div>
                <Button type="submit" className="w-full bg-[#110a2d] hover:bg-[#1f124d] dark:bg-[#5877d6] text-white">
                  Enviar Mensagem
                </Button>
              </form>
            </div>
          </div>
          <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
            © 2025 ImigraFlow. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        isLogin={isLogin}
        setIsLogin={setIsLogin}
      />
    </div>
  );
};

export default Landing;