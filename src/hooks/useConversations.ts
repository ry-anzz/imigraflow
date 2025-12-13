import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export interface Conversation {
  id: string;
  contact_id: string;
  phone_number: string;
  last_message: string | null;
  last_message_at: string | null;
  status: "active" | "pending" | "closed";
  is_ai_active: boolean;
  assigned_to: string | null;
  unread_count: number;
  provider: "twilio" | "meta" | "evolution"; // Adicionei evolution aqui
  contact: {
    id: string;
    name: string | null;
    phone_number: string;
    email: string | null;
  };
  assigned_profile: {
    full_name: string | null;
  } | null;
}

interface ConversationFilters {
  status?: "active" | "pending" | "closed";
  isTransferred?: boolean;
  search?: string;
}

export const useConversations = (filters?: ConversationFilters) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ["conversations", filters],
    queryFn: async () => {
      let query = supabase
        .from("conversations")
        .select(`
          *,
          contact:contacts(id, name, phone_number, email),
          assigned_profile:profiles!conversations_assigned_to_fkey(full_name)
        `)
        .order("last_message_at", { ascending: false, nullsFirst: false });

      if (filters?.status) {
        query = query.eq("status", filters.status);
      }

      // --- CORREÇÃO IMPORTANTE AQUI ---
      if (filters?.isTransferred) {
        // Antes estava filtrando por 'assigned_to' não nulo.
        // Agora filtramos por status 'pending', que é como o robô marca a transferência.
        query = query.eq("status", "pending");
      }

      if (filters?.search) {
        const searchTerm = `%${filters.search}%`;
        // Pesquisa no nome do contato ou telefone
        query = query.or(`contact.name.ilike.${searchTerm},contact.phone_number.ilike.${searchTerm}`, { foreignTable: 'contact' });
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Conversation[];
    },
    enabled: !!user,
  });

  // Create conversation with limit check
  const createConversation = useMutation({
    mutationFn: async ({ contactId, phoneNumber }: { contactId: string; phoneNumber: string }) => {
      // Get tenant_id
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('tenant_id')
        .eq('user_id', user?.id)
        .single();

      if (!userRole) throw new Error('No tenant found');

      // Check conversation limit
      const { data: canCreate, error: limitError } = await supabase.rpc('check_conversation_limit', {
        _tenant_id: userRole.tenant_id
      });

      if (limitError) throw limitError;

      if (!canCreate) {
        toast.error('Limite de atendimentos atingido! Faça upgrade do seu plano.');
        navigate('/dashboard/billing');
        throw new Error('Conversation limit reached');
      }

      // Create conversation
      const { data: conversation, error } = await supabase
        .from('conversations')
        .insert({
          contact_id: contactId,
          phone_number: phoneNumber,
          tenant_id: userRole.tenant_id,
          status: 'active',
          provider: 'evolution' // Define padrão como evolution se criar manual
        })
        .select()
        .single();

      if (error) throw error;

      // Increment conversation count
      await supabase.rpc('increment_conversation_count', {
        _tenant_id: userRole.tenant_id
      });

      // Log usage
      const billingMonth = new Date().toISOString().slice(0, 7) + '-01';
      await supabase.from('usage_logs').insert({
        tenant_id: userRole.tenant_id,
        conversation_id: conversation.id,
        billing_month: billingMonth,
      });

      return conversation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      toast.success('Conversa criada com sucesso');
    },
    onError: (error: Error) => {
      if (error.message !== 'Conversation limit reached') {
        toast.error('Erro ao criar conversa');
      }
    },
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("conversations-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "conversations",
        },
        () => {
          query.refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, query]);

  return {
    ...query,
    createConversation,
  };
};