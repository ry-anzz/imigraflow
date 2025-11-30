import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface ConversationTag {
  id: string;
  tenant_id: string;
  name: string;
  color: string;
  category: 'case_type' | 'status' | 'priority' | 'custom' | null;
  created_at: string;
  updated_at: string;
}

export const useConversationTags = (conversationId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get all available tags for tenant
  const availableTags = useQuery({
    queryKey: ['conversation-tags'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversation_tags')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });

      if (error) throw error;
      return data as ConversationTag[];
    },
    enabled: !!user,
  });

  // Get tags for specific conversation
  const conversationTags = useQuery({
    queryKey: ['conversation-tags', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      const { data, error } = await supabase
        .from('conversation_tag_relations')
        .select('tag_id, conversation_tags(*)')
        .eq('conversation_id', conversationId);

      if (error) throw error;
      return (data?.map(d => d.conversation_tags) || []) as ConversationTag[];
    },
    enabled: !!user && !!conversationId,
  });

  // Add tag to conversation
  const addTag = useMutation({
    mutationFn: async ({ conversationId, tagId }: { conversationId: string; tagId: string }) => {
      const { error } = await supabase
        .from('conversation_tag_relations')
        .insert({ conversation_id: conversationId, tag_id: tagId, created_by: user?.id });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-tags'] });
      toast.success('Tag adicionada');
    },
    onError: () => {
      toast.error('Erro ao adicionar tag');
    },
  });

  // Remove tag from conversation
  const removeTag = useMutation({
    mutationFn: async ({ conversationId, tagId }: { conversationId: string; tagId: string }) => {
      const { error } = await supabase
        .from('conversation_tag_relations')
        .delete()
        .eq('conversation_id', conversationId)
        .eq('tag_id', tagId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-tags'] });
      toast.success('Tag removida');
    },
    onError: () => {
      toast.error('Erro ao remover tag');
    },
  });

  // Create new tag
  const createTag = useMutation({
    mutationFn: async ({ name, color, category }: { name: string; color: string; category?: string }) => {
      // Get tenant_id
      const { data: userRole } = await supabase
        .from('user_roles')
        .select('tenant_id')
        .eq('user_id', user?.id)
        .single();

      if (!userRole) throw new Error('No tenant found');

      const { data, error } = await supabase
        .from('conversation_tags')
        .insert({
          tenant_id: userRole.tenant_id,
          name,
          color,
          category: category || 'custom',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversation-tags'] });
      toast.success('Tag criada');
    },
    onError: () => {
      toast.error('Erro ao criar tag');
    },
  });

  return {
    availableTags: availableTags.data || [],
    conversationTags: conversationTags.data || [],
    isLoading: availableTags.isLoading || conversationTags.isLoading,
    addTag,
    removeTag,
    createTag,
  };
};
