import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-8 text-foreground">Termos de Serviço</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none space-y-6 text-foreground/90">
          <p className="text-muted-foreground">
            <strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}
          </p>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">1. Aceitação dos Termos</h2>
            <p>
              Ao acessar e usar a plataforma ImigraFlow, você concorda em cumprir e ficar vinculado aos seguintes 
              termos e condições de uso. Se você não concordar com qualquer parte destes termos, não deverá usar 
              nossos serviços.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">2. Descrição do Serviço</h2>
            <p>
              ImigraFlow é uma plataforma de atendimento ao cliente via WhatsApp com recursos de automação e 
              inteligência artificial. Fornecemos ferramentas para gerenciar conversas, automatizar respostas e 
              melhorar a eficiência do atendimento.
            </p>
            <p className="mt-2">
              Reservamo-nos o direito de modificar ou descontinuar, temporária ou permanentemente, o serviço 
              (ou qualquer parte dele) com ou sem aviso prévio.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">3. Cadastro e Conta</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">3.1. Criação de Conta</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Você deve fornecer informações precisas, completas e atualizadas durante o cadastro</li>
              <li>É necessário ter 18 anos ou mais para criar uma conta</li>
              <li>Cada usuário pode ter apenas uma conta ativa</li>
              <li>Você é responsável por manter a confidencialidade de sua senha</li>
            </ul>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">3.2. Responsabilidade da Conta</h3>
            <p>
              Você é totalmente responsável por todas as atividades que ocorrem sob sua conta. Notifique-nos 
              imediatamente sobre qualquer uso não autorizado de sua conta.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">4. Uso Aceitável</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">4.1. Você concorda em NÃO:</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Usar o serviço para qualquer propósito ilegal ou não autorizado</li>
              <li>Violar qualquer lei local, estadual, nacional ou internacional</li>
              <li>Transmitir spam, correntes ou mensagens em massa não solicitadas</li>
              <li>Tentar obter acesso não autorizado a qualquer parte do serviço</li>
              <li>Interferir ou interromper o serviço ou servidores conectados</li>
              <li>Usar o serviço para assediar, abusar ou prejudicar outras pessoas</li>
              <li>Compartilhar conteúdo ilegal, difamatório, obsceno ou ofensivo</li>
              <li>Fazer engenharia reversa ou tentar extrair o código-fonte do serviço</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">5. Planos e Pagamentos</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">5.1. Planos de Assinatura</h3>
            <p>
              Oferecemos diferentes planos de assinatura com recursos variados. Os detalhes de cada plano, 
              incluindo preços e recursos, estão disponíveis em nossa página de preços.
            </p>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">5.2. Faturamento</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>As cobranças são processadas mensalmente ou conforme o plano escolhido</li>
              <li>Os preços estão sujeitos a alterações mediante aviso prévio de 30 dias</li>
              <li>Não oferecemos reembolsos para cancelamentos no meio do ciclo de faturamento</li>
              <li>É sua responsabilidade manter informações de pagamento atualizadas</li>
            </ul>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">5.3. Cancelamento</h3>
            <p>
              Você pode cancelar sua assinatura a qualquer momento através do painel de controle. O acesso aos 
              recursos pagos permanecerá até o final do período de faturamento atual.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">6. Propriedade Intelectual</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">6.1. Nossos Direitos</h3>
            <p>
              Todo o conteúdo, recursos e funcionalidades do ImigraFlow (incluindo, mas não se limitando a, 
              software, texto, gráficos, logos, ícones, imagens e código) são propriedade da ImigraFlow e são 
              protegidos por leis de direitos autorais e propriedade intelectual.
            </p>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">6.2. Seus Direitos</h3>
            <p>
              Você mantém todos os direitos sobre o conteúdo que envia ou transmite através do serviço. 
              Ao usar nosso serviço, você nos concede uma licença limitada para processar e exibir esse conteúdo 
              conforme necessário para fornecer o serviço.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">7. Integração com WhatsApp</h2>
            <p>
              Nosso serviço integra-se com a API oficial do WhatsApp Business. Você é responsável por:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Cumprir os Termos de Serviço do WhatsApp e Meta</li>
              <li>Obter consentimento adequado dos destinatários das mensagens</li>
              <li>Seguir as políticas de comércio e mensagens do WhatsApp</li>
              <li>Manter a qualidade e conformidade de suas mensagens</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">8. Privacidade e Dados</h2>
            <p>
              O uso de seus dados pessoais é regido por nossa <Link to="/privacidade" className="text-primary hover:underline">Política de Privacidade</Link>. 
              Ao usar o serviço, você concorda com a coleta e uso de informações conforme descrito na política.
            </p>
            <p className="mt-2">
              Você é responsável por garantir que tem o direito de processar os dados de seus clientes através 
              de nossa plataforma e que está em conformidade com todas as leis de proteção de dados aplicáveis.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">9. Limitação de Responsabilidade</h2>
            <p>
              O serviço é fornecido "como está" e "conforme disponível". Não garantimos que:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>O serviço estará sempre disponível, ininterrupto ou livre de erros</li>
              <li>Os defeitos serão corrigidos imediatamente</li>
              <li>O serviço estará livre de vírus ou outros componentes prejudiciais</li>
              <li>Os resultados do uso do serviço atenderão suas expectativas</li>
            </ul>
            <p className="mt-4">
              Na máxima extensão permitida por lei, não seremos responsáveis por quaisquer danos indiretos, 
              incidentais, especiais, consequenciais ou punitivos, incluindo perda de lucros, dados, uso ou 
              outros prejuízos intangíveis.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">10. Indenização</h2>
            <p>
              Você concorda em nos defender, indenizar e nos manter isentos de quaisquer reivindicações, 
              responsabilidades, danos, perdas e despesas (incluindo honorários advocatícios) decorrentes de:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Sua violação destes Termos de Serviço</li>
              <li>Sua violação de quaisquer direitos de terceiros</li>
              <li>Seu uso ou mau uso do serviço</li>
              <li>Conteúdo que você enviar através do serviço</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">11. Suspensão e Encerramento</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">11.1. Por Nossa Parte</h3>
            <p>
              Reservamos o direito de suspender ou encerrar seu acesso ao serviço imediatamente, sem aviso prévio 
              ou responsabilidade, por qualquer motivo, incluindo, mas não se limitando a:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Violação destes Termos de Serviço</li>
              <li>Atividade fraudulenta ou ilegal</li>
              <li>Abuso do serviço ou de outros usuários</li>
              <li>Falta de pagamento</li>
            </ul>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">11.2. Efeitos do Encerramento</h3>
            <p>
              Após o encerramento, seu direito de usar o serviço cessará imediatamente. Podemos excluir ou 
              desativar seu conteúdo e conta. Não temos obrigação de manter ou fornecer cópias do seu conteúdo.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">12. Modificações dos Termos</h2>
            <p>
              Reservamos o direito de modificar estes termos a qualquer momento. Notificaremos sobre mudanças 
              significativas por e-mail ou através de um aviso em nosso serviço pelo menos 30 dias antes da data 
              de vigência.
            </p>
            <p className="mt-2">
              Seu uso continuado do serviço após a data de vigência constitui aceitação dos novos termos. 
              Se você não concordar com as mudanças, deve parar de usar o serviço e cancelar sua conta.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">13. Lei Aplicável</h2>
            <p>
              Estes Termos de Serviço são regidos e interpretados de acordo com as leis do Brasil. 
              Quaisquer disputas decorrentes destes termos serão resolvidas nos tribunais competentes do Brasil.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">14. Disposições Gerais</h2>
            <h3 className="text-xl font-semibold mb-2 text-foreground">14.1. Acordo Integral</h3>
            <p>
              Estes termos constituem o acordo integral entre você e a ImigraFlow sobre o uso do serviço.
            </p>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">14.2. Divisibilidade</h3>
            <p>
              Se qualquer disposição destes termos for considerada inválida ou inexequível, as disposições 
              restantes permanecerão em pleno vigor e efeito.
            </p>

            <h3 className="text-xl font-semibold mb-2 mt-4 text-foreground">14.3. Renúncia</h3>
            <p>
              Nossa falha em fazer valer qualquer direito ou disposição destes termos não constituirá uma 
              renúncia a esse direito ou disposição.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">15. Contato</h2>
            <p>
              Se você tiver dúvidas sobre estes Termos de Serviço, entre em contato conosco:
            </p>
            <ul className="list-none space-y-2 mt-2">
              <li><strong>E-mail:</strong> contato@imigraflow.com</li>
              <li><strong>Site:</strong> www.imigraflow.com</li>
            </ul>
          </section>

          <div className="mt-12 p-6 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              Ao usar o ImigraFlow, você reconhece que leu, compreendeu e concorda em estar vinculado a estes 
              Termos de Serviço e nossa Política de Privacidade.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
