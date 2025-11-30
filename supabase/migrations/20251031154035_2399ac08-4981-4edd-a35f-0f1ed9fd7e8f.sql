-- Fix security warnings - simplified version

-- Drop and recreate ai_performance_metrics view without SECURITY DEFINER and complex aggregations
DROP VIEW IF EXISTS public.ai_performance_metrics;

CREATE OR REPLACE VIEW public.ai_performance_metrics AS
SELECT 
  c.tenant_id,
  DATE(m.sent_at) as date,
  COUNT(DISTINCT c.id) as conversations_handled,
  COUNT(CASE WHEN m.sender_type = 'ai' THEN 1 END) as ai_messages,
  COUNT(CASE WHEN m.sender_type = 'customer' THEN 1 END) as customer_messages,
  NULL::numeric as avg_response_time_seconds
FROM conversations c
JOIN messages m ON m.conversation_id = c.id
WHERE m.sender_type IN ('ai', 'customer')
GROUP BY c.tenant_id, DATE(m.sent_at);

-- Fix function search paths for security
CREATE OR REPLACE FUNCTION update_conversation_tags_updated_at()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;