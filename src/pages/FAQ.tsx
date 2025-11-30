import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/hooks/useLanguage";

const FAQ = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const faqs = [
    {
      question: t('landing:faq.questions.0.question'),
      answer: t('landing:faq.questions.0.answer'),
    },
    {
      question: t('landing:faq.questions.1.question'),
      answer: t('landing:faq.questions.1.answer'),
    },
    {
      question: t('landing:faq.questions.2.question'),
      answer: t('landing:faq.questions.2.answer'),
    },
    {
      question: t('landing:faq.questions.3.question'),
      answer: t('landing:faq.questions.3.answer'),
    },
    {
      question: t('landing:faq.questions.4.question'),
      answer: t('landing:faq.questions.4.answer'),
    },
    {
      question: t('landing:faq.questions.5.question'),
      answer: t('landing:faq.questions.5.answer'),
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
        <Badge variant="secondary" className="mx-auto">Perguntas Frequentes</Badge>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          Como podemos{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            ajudá-lo?
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Encontre respostas para as perguntas mais comuns sobre o AutoAtende
        </p>
      </section>

      {/* FAQ Accordion */}
      <section className="container py-16 max-w-4xl">
        <Card>
          <CardContent className="pt-6">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>

      {/* CTA Section */}
      <section className="container py-16">
        <Card className="bg-gradient-to-r from-primary to-accent text-primary-foreground">
          <CardContent className="py-12 text-center space-y-6">
            <h2 className="text-3xl font-bold">Ainda tem dúvidas?</h2>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
              Nossa equipe está pronta para ajudar você a começar
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" variant="secondary" onClick={() => navigate('/precos')}>
                Ver Planos
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white/10" onClick={() => navigate('/')}>
                Começar Teste Grátis
                <ArrowRight className="ml-2 h-5 w-5" />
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

export default FAQ;
