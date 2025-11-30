import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.78.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { conversationId } = await req.json();

    if (!conversationId) {
      throw new Error('conversationId is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

    if (!openaiApiKey) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get conversation details
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .select('*, contact:contacts(*)')
      .eq('id', conversationId)
      .single();

    if (convError || !conversation) {
      throw new Error('Conversation not found');
    }

    // Check if AI is active
    if (!conversation.ai_active) {
      console.log('AI is not active for this conversation');
      return new Response(JSON.stringify({ success: false, reason: 'AI not active' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get AI configuration for tenant
    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', conversation.assigned_to || conversation.contact.tenant_id)
      .single();

    const tenantId = profile?.tenant_id || conversation.contact.tenant_id;

    const { data: aiConfig } = await supabase
      .from('ai_configurations')
      .select('*')
      .eq('tenant_id', tenantId)
      .maybeSingle();

    // Get message history
    const { data: messages, error: msgError } = await supabase
      .from('messages')
      .select('*, sender:profiles(full_name)')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (msgError) {
      throw new Error('Failed to fetch messages');
    }

    // Build conversation context
    const conversationMessages = messages?.map(msg => ({
      role: msg.direction === 'inbound' ? 'user' : 'assistant',
      content: msg.content
    })) || [];

    // Build system prompt
    let systemPrompt = aiConfig?.system_prompt || 
      'Você é um assistente virtual útil e profissional. Responda de forma clara e objetiva.';

    // Add business context if available
    if (aiConfig?.business_name) {
      systemPrompt += `\n\nNome do negócio: ${aiConfig.business_name}`;
    }
    if (aiConfig?.business_description) {
      systemPrompt += `\nDescrição: ${aiConfig.business_description}`;
    }

    // Add services info if available
    if (aiConfig?.services && Array.isArray(aiConfig.services) && aiConfig.services.length > 0) {
      systemPrompt += `\n\nServiços disponíveis:\n`;
      aiConfig.services.forEach((service: any) => {
        systemPrompt += `- ${service.name}: ${service.description || ''} - R$ ${service.price}\n`;
      });
    }

    // Add operating hours if available
    if (aiConfig?.operating_hours) {
      systemPrompt += `\n\nHorário de funcionamento: ${JSON.stringify(aiConfig.operating_hours)}`;
    }

    // Add contact name if available
    const contactName = conversation.contact.name;
    if (aiConfig?.ask_name_on_first_contact && !contactName && conversationMessages.length <= 1) {
      systemPrompt += `\n\nImportante: Pergunte o nome do cliente de forma natural na primeira interação.`;
    }

    console.log('Generating AI response with OpenAI GPT-5');

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5-mini-2025-08-07',
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationMessages
        ],
        max_completion_tokens: aiConfig?.max_tokens || 500,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI response generated:', aiResponse);

    // Save AI message to database
    const { data: savedMessage, error: saveError } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        tenant_id: tenantId,
        sender_type: 'ai',
        content: aiResponse,
        message_type: 'text',
        provider: 'evolution',
        is_read: true,
        sent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (saveError || !savedMessage) {
      throw new Error('Failed to save AI message');
    }

    // Update conversation last message
    await supabase
      .from('conversations')
      .update({
        last_message: aiResponse,
        last_message_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    // Send message via Evolution API
    console.log('Sending AI message via Evolution API');
    try {
      const { error: sendError } = await supabase.functions.invoke('send-evolution-message', {
        body: {
          messageId: savedMessage.id,
          conversationId,
          content: aiResponse,
        }
      });

      if (sendError) {
        console.error('Error sending message via Evolution:', sendError);
        await supabase
          .from('messages')
          .update({ twilio_status: 'failed' })
          .eq('id', savedMessage.id);
      }
    } catch (sendErr) {
      console.error('Failed to send AI message:', sendErr);
      await supabase
        .from('messages')
        .update({ twilio_status: 'failed' })
        .eq('id', savedMessage.id);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        messageId: savedMessage.id,
        content: aiResponse 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in generate-ai-response:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
