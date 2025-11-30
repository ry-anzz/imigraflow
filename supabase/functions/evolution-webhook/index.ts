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
    const payload = await req.json();
    console.log('Evolution webhook received:', JSON.stringify(payload, null, 2));

    const event = payload.event;
    const instanceName = payload.instance;
    const data = payload.data;

    if (!instanceName) {
      console.error('No instance name in payload');
      return new Response('Missing instance', { status: 400 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Log webhook
    await supabase.from('evolution_webhook_logs').insert({
      instance_name: instanceName,
      event_type: event,
      payload: payload,
    });

    // Buscar instância
    const { data: instance, error: instanceError } = await supabase
      .from('evolution_instances')
      .select('*')
      .eq('instance_name', instanceName)
      .single();

    if (instanceError || !instance) {
      console.error('Instance not found:', instanceName);
      return new Response('Instance not found', { status: 404 });
    }

    // Atualizar last_webhook_received_at
    await supabase
      .from('evolution_instances')
      .update({ last_webhook_received_at: new Date().toISOString() })
      .eq('id', instance.id);

    // Processar evento
    if (event === 'qrcode.updated') {
      await processQRCodeUpdate(supabase, instance, data);
    } else if (event === 'connection.update') {
      await processConnectionUpdate(supabase, instance, data);
    } else if (event === 'messages.upsert') {
      await processMessageUpsert(supabase, instance, data);
    } else if (event === 'messages.update') {
      await processMessageUpdate(supabase, instance, data);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error processing Evolution webhook:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function processQRCodeUpdate(supabase: any, instance: any, data: any) {
  console.log('QR Code updated:', data);

  const qrCode = data.qrcode?.base64 || data.base64;

  await supabase
    .from('evolution_instances')
    .update({
      qr_code: qrCode,
      qr_code_updated_at: new Date().toISOString(),
      status: 'connecting',
    })
    .eq('id', instance.id);
}

async function processConnectionUpdate(supabase: any, instance: any, data: any) {
  console.log('Connection update:', data);

  const state = data.state;
  
  let status = 'disconnected';
  if (state === 'open') {
    status = 'connected';
  } else if (state === 'connecting') {
    status = 'connecting';
  }

  const updateData: any = {
    status: status,
    connection_state: state,
  };

  if (state === 'open') {
    updateData.qr_code = null;
    updateData.last_connected_at = new Date().toISOString();
    
    if (data.instance?.wuid) {
      const phone = data.instance.wuid.split(':')[0];
      updateData.phone_number = `+${phone}`;
    }
  }

  await supabase
    .from('evolution_instances')
    .update(updateData)
    .eq('id', instance.id);
}

async function processMessageUpsert(supabase: any, instance: any, data: any) {
  console.log('Message upsert received:', {
    instanceId: instance.id,
    tenantId: instance.tenant_id,
    fromMe: data.key?.fromMe
  });

  const tenantId = instance.tenant_id;
  const key = data.key;
  const message = data.message;
  const messageTimestamp = data.messageTimestamp;
  const pushName = data.pushName;

  if (key.fromMe) {
    console.log('Ignoring message sent by us');
    return;
  }

  const messageId = key.id;
  const remoteJid = key.remoteJid;
  const phoneNumber = remoteJid.split('@')[0];
  const normalizedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;

  let messageType = 'text';
  let content = '';
  let mediaUrl = null;

  // Parse message content
  if (message.conversation) {
    content = message.conversation;
    messageType = 'text';
  } else if (message.extendedTextMessage) {
    content = message.extendedTextMessage.text;
    messageType = 'text';
  } else if (message.imageMessage) {
    content = message.imageMessage.caption || '[Image]';
    mediaUrl = message.imageMessage.url;
    messageType = 'image';
  } else if (message.videoMessage) {
    content = message.videoMessage.caption || '[Video]';
    mediaUrl = message.videoMessage.url;
    messageType = 'video';
  } else if (message.documentMessage) {
    content = message.documentMessage.fileName || '[Document]';
    mediaUrl = message.documentMessage.url;
    messageType = 'document';
  } else if (message.audioMessage) {
    content = '[Audio]';
    mediaUrl = message.audioMessage.url;
    messageType = 'audio';
  }

  console.log('Message parsed:', { messageType, contentLength: content.length, hasMedia: !!mediaUrl });

  // Find or create contact
  let contact;
  const { data: existingContact } = await supabase
    .from('contacts')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('phone_number', normalizedPhone)
    .single();

  if (existingContact) {
    contact = existingContact;
    await supabase
      .from('contacts')
      .update({
        name: pushName || contact.name,
        last_interaction_at: new Date().toISOString(),
      })
      .eq('id', contact.id);
      
    console.log('Contact updated:', contact.id);
  } else {
    const { data: newContact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        tenant_id: tenantId,
        phone_number: normalizedPhone,
        name: pushName || normalizedPhone,
        whatsapp_id: phoneNumber,
        last_interaction_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (contactError) {
      console.error('Failed to create contact:', contactError);
      throw contactError;
    }
    contact = newContact;
    console.log('Contact created:', contact.id);
  }

  // Find or create conversation
  let conversation;
  const { data: existingConversation } = await supabase
    .from('conversations')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('contact_id', contact.id)
    .eq('status', 'active')
    .single();

  if (existingConversation) {
    conversation = existingConversation;
    const newUnreadCount = (conversation.unread_count || 0) + 1;
    
    await supabase
      .from('conversations')
      .update({
        last_message: content,
        last_message_at: new Date().toISOString(),
        unread_count: newUnreadCount,
      })
      .eq('id', conversation.id);
      
    console.log('Conversation updated:', { id: conversation.id, unreadCount: newUnreadCount });
  } else {
    const { data: newConversation, error: convError } = await supabase
      .from('conversations')
      .insert({
        tenant_id: tenantId,
        contact_id: contact.id,
        phone_number: normalizedPhone,
        provider: 'evolution',
        status: 'active',
        is_ai_active: true,
        last_message: content,
        last_message_at: new Date().toISOString(),
        evolution_instance_id: instance.id,
      })
      .select()
      .single();

    if (convError) {
      console.error('Failed to create conversation:', convError);
      throw convError;
    }
    conversation = newConversation;
    console.log('Conversation created:', conversation.id);
  }

  const timestamp = new Date(parseInt(messageTimestamp) * 1000);

  const { data: savedMessage, error: msgError } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversation.id,
      tenant_id: tenantId,
      content: content,
      sender_type: 'customer',
      message_type: messageType,
      media_url: mediaUrl,
      provider: 'evolution',
      evolution_message_id: messageId,
      evolution_instance_name: instance.instance_name,
      sent_at: timestamp.toISOString(),
      is_read: false,
    })
    .select()
    .single();

  if (msgError) {
    console.error('Failed to save message:', msgError);
    throw msgError;
  }

  console.log('Message saved:', {
    messageId: savedMessage.id,
    conversationId: conversation.id,
    isAiActive: conversation.is_ai_active
  });

  // Se IA ativa e mensagem de texto, gerar resposta automática
  if (conversation.is_ai_active && messageType === 'text') {
    console.log('Triggering AI response for conversation:', conversation.id);
    
    try {
      await supabase.functions.invoke('generate-ai-response', {
        body: { conversationId: conversation.id }
      });
    } catch (aiError) {
      console.error('Failed to trigger AI response:', aiError);
      // Não falhar o webhook se IA falhar
    }
  }
}

async function processMessageUpdate(supabase: any, instance: any, data: any) {
  console.log('Message status update received:', {
    messageId: data.key?.id,
    status: data.update?.status
  });

  const key = data.key;
  const update = data.update;

  if (!key || !key.id) {
    console.warn('Invalid message update, missing key.id');
    return;
  }

  const messageId = key.id;
  const status = update.status;

  let twilioStatus = 'sent';
  
  if (status === 0) twilioStatus = 'failed';
  else if (status === 1) twilioStatus = 'sending';
  else if (status === 2) twilioStatus = 'sent';
  else if (status === 3) twilioStatus = 'delivered';
  else if (status === 4 || status === 5) twilioStatus = 'read';

  const { error } = await supabase
    .from('messages')
    .update({
      twilio_status: twilioStatus,
      is_read: status >= 4,
    })
    .eq('evolution_message_id', messageId);

  if (error) {
    console.error('Failed to update message status:', error);
  } else {
    console.log('Message status updated:', { messageId, status: twilioStatus });
  }
}
