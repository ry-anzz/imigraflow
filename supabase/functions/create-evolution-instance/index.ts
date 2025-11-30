import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { tenantId, instanceName } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const evolutionApiUrl = Deno.env.get('EVOLUTION_API_BASE_URL');
    const projectToken = Deno.env.get('EVOLUTION_API_PROJECT_TOKEN');

    // Validar se as variáveis de ambiente estão configuradas
    if (!evolutionApiUrl) {
      throw new Error('EVOLUTION_API_BASE_URL não está configurada. Configure nas Secrets do projeto.');
    }
    
    if (!projectToken) {
      throw new Error('EVOLUTION_API_PROJECT_TOKEN não está configurado. Configure nas Secrets do projeto.');
    }

    console.log('Creating Evolution instance:', instanceName);
    console.log('Evolution API URL:', evolutionApiUrl);

    // Criar instância sem customerId para evitar erro "Channel not available for tenant"
    // O projeto Evolution API Cloud deve ter o canal WhatsApp habilitado globalmente
    const requestBody = {
      instanceName,
      qrcode: true,
    };

    console.log('Creating instance without customerId (using project-level defaults)');
    const createInstanceResponse = await fetch(
      `${evolutionApiUrl}/instance/create`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': projectToken || '',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!createInstanceResponse.ok) {
      const errorText = await createInstanceResponse.text();
      let errorMessage = 'Erro desconhecido ao criar instância';
      
      try {
        const errorData = JSON.parse(errorText);
        console.error('Evolution API Error:', {
          statusCode: createInstanceResponse.status,
          errorData
        });
        
        if (errorData.message?.includes('Unauthorized') || createInstanceResponse.status === 401) {
          errorMessage = 'Token inválido. Verifique se o EVOLUTION_API_PROJECT_TOKEN está correto.';
        } else if (errorData.message?.includes('Channel not available')) {
          errorMessage = 'Canal WhatsApp não está habilitado no projeto Evolution API Cloud. Configure o canal no painel da Evolution.';
        } else {
          errorMessage = errorData.message || errorMessage;
        }
      } catch (e) {
        console.error('Failed to parse error:', errorText);
        errorMessage = errorText;
      }
      
      throw new Error(errorMessage);
    }

    const instanceData = await createInstanceResponse.json();
    console.log('Instance created:', instanceData);

    const instanceApiKey = instanceData.hash?.apikey;
    const instanceId = instanceData.instance?.instanceId;

    if (!instanceApiKey) {
      throw new Error('No API key returned from Evolution API');
    }

    // Configurar webhook para a instância
    const webhookUrl = `${supabaseUrl}/functions/v1/evolution-webhook`;
    
    console.log('Setting up webhook:', webhookUrl);
    
    const webhookResponse = await fetch(
      `${evolutionApiUrl}/webhook/set/${instanceName}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': instanceApiKey,
        },
        body: JSON.stringify({
          enabled: true,
          url: webhookUrl,
          webhook_by_events: false,
          webhook_base64: false,
          events: [
            'QRCODE_UPDATED',
            'MESSAGES_UPSERT',
            'MESSAGES_UPDATE',
            'CONNECTION_UPDATE',
            'SEND_MESSAGE',
          ],
        }),
      }
    );

    if (!webhookResponse.ok) {
      console.error('Failed to configure webhook:', await webhookResponse.text());
    }

    // Conectar instância (gerar QR code)
    console.log('Connecting instance to generate QR code...');
    
    const connectResponse = await fetch(
      `${evolutionApiUrl}/instance/connect/${instanceName}`,
      {
        method: 'GET',
        headers: {
          'apikey': instanceApiKey,
        },
      }
    );

    let qrCode = null;
    if (connectResponse.ok) {
      const connectData = await connectResponse.json();
      qrCode = connectData.base64 || connectData.qrcode?.base64;
      console.log('QR code generated');
    }

    // Salvar no banco
    const { data: savedInstance, error: saveError } = await supabase
      .from('evolution_instances')
      .insert({
        tenant_id: tenantId,
        instance_name: instanceName,
        instance_id: instanceId,
        api_key: instanceApiKey,
        status: 'connecting',
        qr_code: qrCode,
        qr_code_updated_at: new Date().toISOString(),
        webhook_configured: true,
      })
      .select()
      .single();

    if (saveError) throw saveError;

    console.log('Instance saved to database');

    return new Response(
      JSON.stringify({
        success: true,
        instance: savedInstance,
        qrCode: qrCode,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error creating Evolution instance:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
