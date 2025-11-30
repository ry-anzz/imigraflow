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
    const { instanceId } = await req.json();
    
    console.log('Checking status for instance:', instanceId);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: instance, error } = await supabase
      .from('evolution_instances')
      .select('*')
      .eq('id', instanceId)
      .single();

    if (error) {
      console.error('Instance not found:', instanceId, error);
      throw error;
    }

    const evolutionApiUrl = Deno.env.get('EVOLUTION_API_BASE_URL')!;

    const response = await fetch(
      `${evolutionApiUrl}/instance/connectionState/${instance.instance_name}`,
      {
        method: 'GET',
        headers: {
          'apikey': instance.api_key,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Evolution API error:', {
        status: response.status,
        instance: instance.instance_name,
        error: errorText
      });
      throw new Error(`Failed to check instance status: ${errorText}`);
    }

    const statusData = await response.json();
    console.log('Instance status checked:', {
      instance: instance.instance_name,
      state: statusData.state
    });

    const state = statusData.state;
    
    let status = 'disconnected';
    if (state === 'open') status = 'connected';
    else if (state === 'connecting') status = 'connecting';

    await supabase
      .from('evolution_instances')
      .update({
        status: status,
        connection_state: state,
      })
      .eq('id', instanceId);

    return new Response(
      JSON.stringify({ success: true, status, state }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error checking status:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
