import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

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
      throw new Error('Missing conversationId');
    }

    console.log('Generating summary for conversation:', conversationId);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Get conversation messages
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('content, transcription, sender_type, sent_at')
      .eq('conversation_id', conversationId)
      .order('sent_at', { ascending: true });

    if (messagesError) throw messagesError;

    if (!messages || messages.length === 0) {
      throw new Error('No messages found');
    }

    // Build conversation history
    const conversationHistory = messages
      .map((msg) => {
        const content = msg.transcription || msg.content;
        const role = msg.sender_type === 'customer' ? 'Cliente' : 'Assistente';
        return `${role}: ${content}`;
      })
      .join('\n');

    console.log('Conversation history built, messages:', messages.length);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Call Lovable AI with tool calling for structured extraction
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em analisar conversas de atendimento sobre imigração para os EUA. Analise a conversa e forneça informações estruturadas.',
          },
          {
            role: 'user',
            content: `Analise a seguinte conversa e forneça:
1. Objetivo principal do cliente
2. Resumo conciso da conversa (2-3 parágrafos)
3. Tópicos-chave discutidos
4. Sentimento geral (positive, neutral, negative)
5. Tags sugeridas para classificação

Conversa:
${conversationHistory}`,
          },
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'generate_summary',
              description: 'Gera resumo estruturado da conversa',
              parameters: {
                type: 'object',
                properties: {
                  customer_objective: {
                    type: 'string',
                    description: 'Objetivo principal do cliente',
                  },
                  summary: {
                    type: 'string',
                    description: 'Resumo conciso da conversa',
                  },
                  key_topics: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Tópicos-chave discutidos',
                  },
                  sentiment: {
                    type: 'string',
                    enum: ['positive', 'neutral', 'negative'],
                    description: 'Sentimento geral da conversa',
                  },
                  recommended_tags: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Tags sugeridas para classificação',
                  },
                },
                required: ['customer_objective', 'summary', 'key_topics', 'sentiment'],
              },
            },
          },
        ],
        tool_choice: { type: 'function', function: { name: 'generate_summary' } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      throw new Error(`AI API failed: ${errorText}`);
    }

    const aiResponse = await response.json();
    console.log('AI response received');

    const toolCall = aiResponse.choices[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error('No tool call in AI response');
    }

    const summaryData = JSON.parse(toolCall.function.arguments);
    console.log('Summary data extracted:', summaryData);

    // Get or create conversation context
    const { data: existingContext } = await supabase
      .from('conversation_contexts')
      .select('id')
      .eq('conversation_id', conversationId)
      .maybeSingle();

    if (existingContext) {
      // Update existing context
      const { error: updateError } = await supabase
        .from('conversation_contexts')
        .update({
          ai_summary: summaryData.summary,
          customer_objective: summaryData.customer_objective,
          key_topics: summaryData.key_topics,
          sentiment: summaryData.sentiment,
          summary_last_updated_at: new Date().toISOString(),
        })
        .eq('id', existingContext.id);

      if (updateError) throw updateError;
    } else {
      // Create new context
      const { error: insertError } = await supabase
        .from('conversation_contexts')
        .insert({
          conversation_id: conversationId,
          ai_summary: summaryData.summary,
          customer_objective: summaryData.customer_objective,
          key_topics: summaryData.key_topics,
          sentiment: summaryData.sentiment,
          summary_last_updated_at: new Date().toISOString(),
        });

      if (insertError) throw insertError;
    }

    console.log('Conversation context updated successfully');

    return new Response(
      JSON.stringify({
        success: true,
        summary: summaryData,
        recommended_tags: summaryData.recommended_tags || [],
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-conversation-summary:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
