-- Create enums for subscription
CREATE TYPE subscription_plan AS ENUM ('small_business', 'professional', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing');

-- Create subscriptions table
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE UNIQUE,
  plan_type subscription_plan NOT NULL DEFAULT 'small_business',
  status subscription_status NOT NULL DEFAULT 'trialing',
  
  -- Stripe IDs
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  
  -- Plan limits
  monthly_conversation_limit INTEGER NOT NULL,
  current_month_conversations INTEGER NOT NULL DEFAULT 0,
  
  -- Enabled features
  has_advanced_ai BOOLEAN NOT NULL DEFAULT false,
  has_auto_scheduling BOOLEAN NOT NULL DEFAULT false,
  has_pricing_info BOOLEAN NOT NULL DEFAULT false,
  has_priority_support BOOLEAN NOT NULL DEFAULT false,
  
  -- Billing periods
  trial_ends_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  
  -- Trial phone tracking
  trial_phone_number TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_subscriptions_tenant_id ON public.subscriptions(tenant_id);
CREATE INDEX idx_subscriptions_stripe_customer_id ON public.subscriptions(stripe_customer_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscriptions
CREATE POLICY "Users can view own tenant subscription"
ON public.subscriptions FOR SELECT
USING (tenant_id = get_user_tenant_id(auth.uid()));

CREATE POLICY "Owners can update own tenant subscription"
ON public.subscriptions FOR UPDATE
USING (
  tenant_id = get_user_tenant_id(auth.uid()) AND
  has_role_in_tenant(auth.uid(), tenant_id, 'owner'::app_role)
);

-- Trigger for updated_at
CREATE TRIGGER update_subscriptions_updated_at
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create usage_logs table
CREATE TABLE public.usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  
  -- Usage tracking
  conversation_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  message_count INTEGER NOT NULL DEFAULT 1,
  ai_messages INTEGER NOT NULL DEFAULT 0,
  agent_messages INTEGER NOT NULL DEFAULT 0,
  
  -- Billing period tracking
  billing_month DATE NOT NULL,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for performance and billing
CREATE INDEX idx_usage_logs_tenant_billing ON public.usage_logs(tenant_id, billing_month);
CREATE INDEX idx_usage_logs_conversation ON public.usage_logs(conversation_id);

-- Enable RLS
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for usage_logs
CREATE POLICY "Users can view own tenant usage"
ON public.usage_logs FOR SELECT
USING (user_belongs_to_tenant(auth.uid(), tenant_id));

CREATE POLICY "System can insert usage logs"
ON public.usage_logs FOR INSERT
WITH CHECK (user_belongs_to_tenant(auth.uid(), tenant_id));

-- Function to increment conversation count
CREATE OR REPLACE FUNCTION increment_conversation_count(_tenant_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.subscriptions
  SET 
    current_month_conversations = current_month_conversations + 1,
    updated_at = now()
  WHERE tenant_id = _tenant_id;
END;
$$;

-- Function to reset monthly conversation count
CREATE OR REPLACE FUNCTION reset_monthly_conversation_count(_tenant_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.subscriptions
  SET 
    current_month_conversations = 0,
    current_period_start = now(),
    current_period_end = now() + INTERVAL '1 month',
    updated_at = now()
  WHERE tenant_id = _tenant_id;
END;
$$;

-- Function to check conversation limit
CREATE OR REPLACE FUNCTION check_conversation_limit(_tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  subscription_record RECORD;
BEGIN
  SELECT 
    current_month_conversations,
    monthly_conversation_limit,
    status
  INTO subscription_record
  FROM public.subscriptions
  WHERE tenant_id = _tenant_id;
  
  -- If no subscription or not active, block
  IF NOT FOUND OR subscription_record.status NOT IN ('active', 'trialing') THEN
    RETURN false;
  END IF;
  
  -- Check if within limit
  RETURN subscription_record.current_month_conversations < subscription_record.monthly_conversation_limit;
END;
$$;

-- Trigger to create default subscription for new tenants
CREATE OR REPLACE FUNCTION create_default_subscription()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.subscriptions (
    tenant_id,
    plan_type,
    status,
    monthly_conversation_limit,
    has_advanced_ai,
    has_auto_scheduling,
    has_pricing_info,
    has_priority_support,
    trial_ends_at,
    current_period_start,
    current_period_end
  ) VALUES (
    NEW.id,
    'small_business',
    'trialing',
    100,
    false,
    false,
    false,
    false,
    now() + INTERVAL '7 days',
    now(),
    now() + INTERVAL '1 month'
  );
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER create_subscription_on_tenant
AFTER INSERT ON public.tenants
FOR EACH ROW
EXECUTE FUNCTION create_default_subscription();