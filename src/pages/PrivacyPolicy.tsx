import { Button } from "@/components/ui/button";
import { MessageSquare, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">AutoAtende</span>
          </Link>
          <Link to="/">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-4">Política de Privacidade</h1>
        <p className="text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString('pt-BR')}</p>

        <div className="prose prose-slate dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introdução</h2>
            <p className="text-muted-foreground leading-relaxed">
              A AutoAtende ("nós", "nosso" ou "nos") está comprometida em proteger a privacidade dos usuários ("você" ou "seu") 
              de nossa plataforma de atendimento automatizado via WhatsApp. Esta Política de Privacidade descreve como coletamos, 
              usamos, armazenamos e protegemos suas informações pessoais.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">2. Informações que Coletamos</h2>
            
            <h3 className="text-xl font-semibold mb-3 mt-6">2.1 Informações Fornecidas por Você</h3>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Dados de cadastro: nome, e-mail, telefone e informações da empresa</li>
              <li>Credenciais de autenticação para acesso à plataforma</li>
              <li>Informações de configuração da IA e personalização do atendimento</li>
              <li>Dados de integração com WhatsApp Business API</li>
              <li>Informações de pagamento processadas por terceiros (Stripe)</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-6">2.2 Informações Coletadas Automaticamente</h3>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Dados de uso da plataforma (páginas visitadas, recursos utilizados)</li>
              <li>Informações técnicas (endereço IP, tipo de navegador, sistema operacional)</li>
              <li>Logs de conversas e interações via WhatsApp</li>
              <li>Métricas de desempenho e análise de atendimento</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-6">2.3 Informações de Clientes Finais</h3>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Mensagens enviadas e recebidas via WhatsApp</li>
              <li>Números de telefone e nomes dos contatos</li>
              <li>Histórico de conversas e interações</li>
              <li>Mídia compartilhada (imagens, áudios, documentos)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">3. Como Usamos suas Informações</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Fornecer, operar e manter nossos serviços de atendimento automatizado</li>
              <li>Processar suas transações e gerenciar assinaturas</li>
              <li>Melhorar, personalizar e expandir nossos serviços</li>
              <li>Treinar e aprimorar modelos de inteligência artificial</li>
              <li>Comunicar atualizações, notificações e suporte técnico</li>
              <li>Prevenir fraudes e garantir a segurança da plataforma</li>
              <li>Gerar relatórios analíticos e estatísticas de uso</li>
              <li>Cumprir obrigações legais e regulatórias</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">4. Base Legal para Processamento</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Processamos suas informações com base nas seguintes bases legais:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li><strong>Execução de contrato:</strong> Para fornecer os serviços que você contratou</li>
              <li><strong>Consentimento:</strong> Quando você nos autoriza expressamente</li>
              <li><strong>Interesse legítimo:</strong> Para melhorar nossos serviços e prevenir fraudes</li>
              <li><strong>Obrigação legal:</strong> Para cumprir requisitos legais e regulatórios</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">5. Compartilhamento de Informações</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Não vendemos suas informações pessoais. Podemos compartilhar dados apenas nas seguintes situações:
            </p>
            
            <h3 className="text-xl font-semibold mb-3 mt-6">5.1 Provedores de Serviço</h3>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Hospedagem e infraestrutura (Lovable Cloud/Supabase)</li>
              <li>Processamento de pagamentos (Stripe)</li>
              <li>API do WhatsApp Business (Meta)</li>
              <li>Serviços de IA e processamento de linguagem natural</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-6">5.2 Requisitos Legais</h3>
            <p className="text-muted-foreground leading-relaxed">
              Podemos divulgar informações se exigido por lei, ordem judicial ou processo legal válido.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-6">5.3 Proteção de Direitos</h3>
            <p className="text-muted-foreground leading-relaxed">
              Para proteger nossos direitos, propriedade, segurança ou de nossos usuários.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">6. Armazenamento e Segurança de Dados</h2>
            
            <h3 className="text-xl font-semibold mb-3 mt-6">6.1 Localização dos Dados</h3>
            <p className="text-muted-foreground leading-relaxed">
              Seus dados são armazenados em servidores seguros fornecidos por nossos parceiros de infraestrutura, 
              que podem estar localizados em diferentes regiões geográficas para garantir desempenho e redundância.
            </p>

            <h3 className="text-xl font-semibold mb-3 mt-6">6.2 Medidas de Segurança</h3>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Criptografia de dados em trânsito e em repouso</li>
              <li>Autenticação segura e controle de acesso</li>
              <li>Monitoramento contínuo de segurança</li>
              <li>Backups regulares e planos de recuperação de desastres</li>
              <li>Auditorias de segurança periódicas</li>
            </ul>

            <h3 className="text-xl font-semibold mb-3 mt-6">6.3 Retenção de Dados</h3>
            <p className="text-muted-foreground leading-relaxed">
              Mantemos suas informações pelo tempo necessário para fornecer nossos serviços e cumprir 
              obrigações legais. Conversas e logs podem ser retidos por até 5 anos para fins de auditoria e conformidade.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">7. Seus Direitos (LGPD/GDPR)</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Você tem os seguintes direitos em relação às suas informações pessoais:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li><strong>Acesso:</strong> Solicitar cópia dos dados que mantemos sobre você</li>
              <li><strong>Retificação:</strong> Corrigir informações imprecisas ou incompletas</li>
              <li><strong>Exclusão:</strong> Solicitar a exclusão de seus dados pessoais</li>
              <li><strong>Portabilidade:</strong> Receber seus dados em formato estruturado</li>
              <li><strong>Oposição:</strong> Opor-se ao processamento de seus dados</li>
              <li><strong>Revogação de consentimento:</strong> Retirar consentimento a qualquer momento</li>
              <li><strong>Revisão de decisões automatizadas:</strong> Contestar decisões baseadas apenas em processamento automatizado</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Para exercer qualquer desses direitos, entre em contato conosco através dos canais listados na seção de contato.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">8. Cookies e Tecnologias Similares</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Utilizamos cookies e tecnologias similares para:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Manter você conectado à plataforma</li>
              <li>Entender como você usa nossos serviços</li>
              <li>Personalizar sua experiência</li>
              <li>Melhorar desempenho e segurança</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-4">
              Você pode configurar seu navegador para recusar cookies, mas isso pode afetar 
              a funcionalidade de alguns recursos da plataforma.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">9. Privacidade de Menores</h2>
            <p className="text-muted-foreground leading-relaxed">
              Nossos serviços não são direcionados a menores de 18 anos. Não coletamos intencionalmente 
              informações pessoais de menores. Se tomarmos conhecimento de que coletamos dados de um menor, 
              tomaremos medidas imediatas para excluí-los.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">10. Transferências Internacionais</h2>
            <p className="text-muted-foreground leading-relaxed">
              Seus dados podem ser transferidos e processados em países diferentes do seu país de residência. 
              Garantimos que todas as transferências internacionais sejam realizadas com salvaguardas apropriadas, 
              em conformidade com leis de proteção de dados aplicáveis (LGPD, GDPR).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">11. Uso de Inteligência Artificial</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Nossa plataforma utiliza tecnologias de IA para automatizar atendimentos. Informações importantes:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Conversas podem ser usadas para treinar e melhorar modelos de IA</li>
              <li>Você pode optar por não participar do treinamento de modelos</li>
              <li>Implementamos salvaguardas para evitar vieses e discriminação</li>
              <li>Decisões automatizadas críticas podem ser revisadas por humanos</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">12. Alterações nesta Política</h2>
            <p className="text-muted-foreground leading-relaxed">
              Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre alterações 
              significativas por e-mail ou através de aviso destacado em nossa plataforma. A data da "Última atualização" 
              no topo desta página indica quando a política foi revisada pela última vez.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">13. Encarregado de Proteção de Dados (DPO)</h2>
            <p className="text-muted-foreground leading-relaxed">
              Se você tiver dúvidas sobre esta Política de Privacidade ou sobre como tratamos seus dados, 
              entre em contato com nosso Encarregado de Proteção de Dados:
            </p>
            <div className="bg-secondary/30 p-6 rounded-lg mt-4">
              <p className="text-muted-foreground"><strong>E-mail:</strong> privacidade@autoatende.com</p>
              <p className="text-muted-foreground"><strong>Endereço:</strong> [Endereço da empresa]</p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">14. Autoridade de Proteção de Dados</h2>
            <p className="text-muted-foreground leading-relaxed">
              Você tem o direito de apresentar uma reclamação à Autoridade Nacional de Proteção de Dados (ANPD) 
              ou à autoridade de proteção de dados competente em sua jurisdição, se acreditar que o processamento 
              de seus dados pessoais viola as leis aplicáveis.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">15. Contato</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Para questões, dúvidas ou solicitações relacionadas a esta Política de Privacidade ou ao tratamento 
              de seus dados pessoais, entre em contato conosco:
            </p>
            <div className="bg-secondary/30 p-6 rounded-lg">
              <p className="text-muted-foreground"><strong>E-mail:</strong> contato@autoatende.com</p>
              <p className="text-muted-foreground"><strong>E-mail DPO:</strong> privacidade@autoatende.com</p>
              <p className="text-muted-foreground"><strong>Website:</strong> www.autoatende.com</p>
            </div>
          </section>

          <div className="border-t pt-8 mt-12">
            <p className="text-sm text-muted-foreground">
              Ao utilizar a plataforma AutoAtende, você concorda com os termos desta Política de Privacidade.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-secondary/30 mt-16">
        <div className="container py-8">
          <div className="flex items-center justify-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <span className="font-bold">AutoAtende</span>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-2">
            © 2025 AutoAtende. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
