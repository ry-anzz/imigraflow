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
    
    console.log('Disconnecting instance:', instanceId);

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

    console.log('Logging out instance:', instance.instance_name);
    
    try {
      const logoutResponse = await fetch(
        `${evolutionApiUrl}/instance/logout/${instance.instance_name}`,
        {
          method: 'DELETE',
          headers: {
            'apikey': instance.api_key,
          },
        }
      );
      
      if (!logoutResponse.ok) {
        console.warn('Logout failed (may already be logged out):', await logoutResponse.text());
      }
    } catch (e) {
      console.warn('Error during logout (continuing):', e);
    }

    console.log('Deleting instance:', instance.instance_name);
    
    try {
      const deleteResponse = await fetch(
        `${evolutionApiUrl}/instance/delete/${instance.instance_name}`,
        {
          method: 'DELETE',
          headers: {
            'apikey': instance.api_key,
          },
        }
      );
      
      if (!deleteResponse.ok) {
        console.warn('Delete failed (may already be deleted):', await deleteResponse.text());
      }
    } catch (e) {
      console.warn('Error during delete (continuing):', e);
    }

    const { error: deleteError } = await supabase
      .from('evolution_instances')
      .delete()
      .eq('id', instanceId);
      
    if (deleteError) {
      console.error('Failed to delete from database:', deleteError);
      throw deleteError;
    }

    console.log('Instance successfully removed:', {
      instanceId,
      instanceName: instance.instance_name
    });

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error disconnecting instance:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
