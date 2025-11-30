import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2023-10-16',
});

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature!,
      Deno.env.get('STRIPE_WEBHOOK_SECRET') || ''
    );

    console.log('Received Stripe webhook event:', event.type);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const tenantId = session.metadata?.tenant_id;
        
        if (!tenantId) {
          console.error('No tenant_id in session metadata');
          break;
        }

        console.log('Checkout completed for tenant:', tenantId);

        // Get subscription details
        const subscriptionId = session.subscription as string;
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const priceId = subscription.items.data[0].price.id;

        // Map price to plan type and limits
        let planType: 'small_business' | 'professional' | 'enterprise' = 'small_business';
        let limit = 100;
        let hasAdvancedAi = false;
        let hasAutoScheduling = false;
        let hasPricingInfo = false;
        let hasPrioritySupport = false;

        if (priceId.includes('professional')) {
          planType = 'professional';
          limit = 500;
          hasAdvancedAi = true;
          hasAutoScheduling = true;
          hasPricingInfo = true;
        } else if (priceId.includes('enterprise')) {
          planType = 'enterprise';
          limit = 1500;
          hasAdvancedAi = true;
          hasAutoScheduling = true;
          hasPricingInfo = true;
          hasPrioritySupport = true;
        }

        // Update subscription in database
        const { error } = await supabase
          .from('subscriptions')
          .update({
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: subscriptionId,
            plan_type: planType,
            status: 'active',
            monthly_conversation_limit: limit,
            has_advanced_ai: hasAdvancedAi,
            has_auto_scheduling: hasAutoScheduling,
            has_pricing_info: hasPricingInfo,
            has_priority_support: hasPrioritySupport,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            trial_ends_at: null,
          })
          .eq('tenant_id', tenantId);

        if (error) {
          console.error('Error updating subscription:', error);
        } else {
          console.log('Subscription updated successfully');
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const priceId = subscription.items.data[0].price.id;
        
        console.log('Subscription updated, price ID:', priceId);

        // Map price to plan type and limits
        let planType: 'small_business' | 'professional' | 'enterprise' = 'small_business';
        let limit = 100;
        let hasAdvancedAi = false;
        let hasAutoScheduling = false;
        let hasPricingInfo = false;
        let hasPrioritySupport = false;

        // Map based on price ID
        if (priceId.includes('professional')) {
          planType = 'professional';
          limit = 500;
          hasAdvancedAi = true;
          hasAutoScheduling = true;
          hasPricingInfo = true;
        } else if (priceId.includes('enterprise')) {
          planType = 'enterprise';
          limit = 1500;
          hasAdvancedAi = true;
          hasAutoScheduling = true;
          hasPricingInfo = true;
          hasPrioritySupport = true;
        }

        const { error } = await supabase
          .from('subscriptions')
          .update({
            plan_type: planType,
            monthly_conversation_limit: limit,
            has_advanced_ai: hasAdvancedAi,
            has_auto_scheduling: hasAutoScheduling,
            has_pricing_info: hasPricingInfo,
            has_priority_support: hasPrioritySupport,
            status: subscription.status === 'active' ? 'active' : 
                   subscription.status === 'past_due' ? 'past_due' :
                   subscription.status === 'canceled' ? 'canceled' : 'trialing',
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error updating subscription:', error);
        } else {
          console.log('Subscription updated successfully with plan:', planType);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        
        console.log('Subscription canceled:', subscription.id);

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'canceled',
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error marking subscription as canceled:', error);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        
        if (invoice.subscription) {
          console.log('Payment succeeded for subscription:', invoice.subscription);

          // Get tenant_id from subscription
          const { data: subscription } = await supabase
            .from('subscriptions')
            .select('tenant_id')
            .eq('stripe_subscription_id', invoice.subscription as string)
            .single();

          if (subscription) {
            // Reset monthly conversation count
            const { error } = await supabase.rpc('reset_monthly_conversation_count', {
              _tenant_id: subscription.tenant_id,
            });

            if (error) {
              console.error('Error resetting conversation count:', error);
            } else {
              console.log('Conversation count reset for tenant:', subscription.tenant_id);
            }
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        
        if (invoice.subscription) {
          console.log('Payment failed for subscription:', invoice.subscription);

          const { error } = await supabase
            .from('subscriptions')
            .update({
              status: 'past_due',
            })
            .eq('stripe_subscription_id', invoice.subscription as string);

          if (error) {
            console.error('Error marking subscription as past_due:', error);
          }
        }
        break;
      }

      default:
        console.log('Unhandled event type:', event.type);
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
