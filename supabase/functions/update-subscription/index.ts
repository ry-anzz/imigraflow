import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[UPDATE-SUBSCRIPTION] ${step}${detailsStr}`);
};

// Map price IDs to plan types and limits
const PLAN_MAPPING: Record<string, { type: string; limit: number }> = {
  'price_small_business_monthly': { type: 'small_business', limit: 100 },
  'price_professional_monthly': { type: 'professional', limit: 500 },
  'price_enterprise_monthly': { type: 'enterprise', limit: 1500 },
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");
    
    logStep("User authenticated", { userId: user.id });

    const { priceId } = await req.json();
    if (!priceId) throw new Error("Price ID is required");

    logStep("Request data", { priceId });

    // Get user's tenant
    const { data: userRole } = await supabaseClient
      .from('user_roles')
      .select('tenant_id')
      .eq('user_id', user.id)
      .single();

    if (!userRole) throw new Error('No tenant found');
    logStep("Tenant found", { tenantId: userRole.tenant_id });

    // Get current subscription
    const { data: subscription, error: subError } = await supabaseClient
      .from('subscriptions')
      .select('*')
      .eq('tenant_id', userRole.tenant_id)
      .single();

    if (subError || !subscription) throw new Error('No subscription found');
    logStep("Current subscription", { 
      plan: subscription.plan_type, 
      limit: subscription.monthly_conversation_limit,
      usage: subscription.current_month_conversations 
    });

    // Validate new plan
    const newPlan = PLAN_MAPPING[priceId];
    if (!newPlan) throw new Error('Invalid price ID');

    // Check if downgrade is possible
    if (newPlan.limit < subscription.monthly_conversation_limit) {
      if (subscription.current_month_conversations > newPlan.limit) {
        logStep("Downgrade blocked - usage exceeds new limit");
        throw new Error(
          `Você já usou ${subscription.current_month_conversations} atendimentos este mês. ` +
          `O plano ${newPlan.type} permite apenas ${newPlan.limit} atendimentos.`
        );
      }
    }

    // Get Stripe subscription
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripe_subscription_id);
    logStep("Stripe subscription retrieved", { id: stripeSubscription.id });

    // Update subscription in Stripe
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.stripe_subscription_id,
      {
        items: [{
          id: stripeSubscription.items.data[0].id,
          price: priceId,
        }],
        proration_behavior: 'create_prorations',
      }
    );

    logStep("Stripe subscription updated", { id: updatedSubscription.id });

    // Update in database
    const { error: updateError } = await supabaseClient
      .from('subscriptions')
      .update({
        plan_type: newPlan.type,
        monthly_conversation_limit: newPlan.limit,
        updated_at: new Date().toISOString(),
      })
      .eq('tenant_id', userRole.tenant_id);

    if (updateError) throw updateError;
    logStep("Database updated");

    return new Response(
      JSON.stringify({ 
        success: true,
        plan: newPlan.type,
        limit: newPlan.limit 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
