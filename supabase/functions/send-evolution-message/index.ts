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
    const { messageId, conversationId, content, mediaUrl } = await req.json();
    
    console.log('Sending Evolution message:', { messageId, conversationId, hasMedia: !!mediaUrl });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: message, error: msgError } = await supabase
      .from('messages')
      .select(`
        *,
        conversation:conversations!inner(
          *,
          contact:contacts(*),
          evolution_instance:evolution_instances(*)
        )
      `)
      .eq('id', messageId)
      .single();

    if (msgError) throw msgError;

    const instance = message.conversation.evolution_instance;
    if (!instance) {
      throw new Error('No Evolution instance linked to this conversation');
    }

    const recipientPhone = message.conversation.contact.phone_number.replace('+', '');

    const evolutionApiUrl = Deno.env.get('EVOLUTION_API_BASE_URL')!;
    const instanceName = instance.instance_name;
    const apiKey = instance.api_key;

    let endpoint = `${evolutionApiUrl}/message/sendText/${instanceName}`;
    let body: any = {
      number: recipientPhone,
      text: content,
    };

    if (mediaUrl) {
      const mediaType = message.message_type || 'image';
      
      if (mediaType === 'image') {
        endpoint = `${evolutionApiUrl}/message/sendMedia/${instanceName}`;
        body = {
          number: recipientPhone,
          mediatype: 'image',
          media: mediaUrl,
          caption: content !== '[Image]' ? content : '',
        };
      } else if (mediaType === 'video') {
        endpoint = `${evolutionApiUrl}/message/sendMedia/${instanceName}`;
        body = {
          number: recipientPhone,
          mediatype: 'video',
          media: mediaUrl,
          caption: content !== '[Video]' ? content : '',
        };
      } else if (mediaType === 'document') {
        endpoint = `${evolutionApiUrl}/message/sendMedia/${instanceName}`;
        body = {
          number: recipientPhone,
          mediatype: 'document',
          media: mediaUrl,
          fileName: 'document.pdf',
        };
      } else if (mediaType === 'audio') {
        endpoint = `${evolutionApiUrl}/message/sendWhatsAppAudio/${instanceName}`;
        body = {
          number: recipientPhone,
          audio: mediaUrl,
        };
      }
    }

    console.log('Sending Evolution API message:', { endpoint, body });

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': apiKey,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Evolution API error:', {
        status: response.status,
        endpoint,
        error: errorText
      });
      throw new Error(`Evolution API error: ${errorText}`);
    }

    const data = await response.json();
    console.log('Evolution API success:', {
      messageId,
      evolutionMessageId: data.key?.id,
      status: 'sent'
    });

    await supabase
      .from('messages')
      .update({
        evolution_message_id: data.key?.id,
        evolution_instance_name: instanceName,
        twilio_status: 'sent',
      })
      .eq('id', messageId);

    await supabase
      .from('conversations')
      .update({
        last_message: content,
        last_message_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error sending Evolution message:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    try {
      const body = await req.json();
      const messageId = body.messageId;
      
      if (messageId) {
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
        );
        
        await supabase
          .from('messages')
          .update({ 
            twilio_status: 'failed',
            twilio_error_message: error instanceof Error ? error.message : 'Unknown error'
          })
          .eq('id', messageId);
          
        console.log('Message status updated to failed:', messageId);
      }
    } catch (e) {
      console.error('Failed to update message status:', e);
    }

    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
