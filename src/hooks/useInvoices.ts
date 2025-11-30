import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  date: string;
  pdf_url: string | null;
  hosted_url: string | null;
  number: string | null;
}

export const useInvoices = () => {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('get-invoices');
      
      if (error) throw error;
      
      return (data?.invoices || []) as Invoice[];
    },
  });
};
