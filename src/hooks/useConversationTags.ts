import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Tags pré-definidas para manter a organização visual (já que não temos tabela de cores)
export const PREDEFINED_TAGS = [
  { name: 'Novo Cliente', color: '#2563eb' }, // Azul
  { name: 'Lead Quente', color: '#dc2626' },  // Vermelho
  { name: 'Aguardando', color: '#d97706' },   // Laranja
  { name: 'Fechado', color: '#16a34a' },      // Verde
  { name: 'Importante', color: '#9333ea' },   // Roxo
];

export const useConversationTags = (conversationId?: string) => {
  const queryClient = useQueryClient();

  // 1. Busca as tags atuais do contato vinculado à conversa
  const conversationTags = useQuery({
    queryKey: ['contact-tags', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      // Busca o contato através da conversa
      const { data: conversation, error } = await supabase
        .from('conversations')
        .select(`
          contact_id,
          contacts (
            tags
          )
        `)
        .eq('id', conversationId)
        .single();

      if (error) throw error;
      
      // Retorna o array de tags (strings) ou array vazio
      return conversation?.contacts?.tags || [];
    },
    enabled: !!conversationId,
  });

  // 2. Adicionar Tag (Atualiza o array no banco)
  const addTag = useMutation({
    mutationFn: async ({ tag }: { tag: string }) => {
      if (!conversationId) return;

      // Primeiro, pegamos as tags atuais
      const currentTags = conversationTags.data || [];
      if (currentTags.includes(tag)) return; // Evita duplicados

      const newTags = [...currentTags, tag];

      // Busca o ID do contato
      const { data: conv } = await supabase
        .from('conversations')
        .select('contact_id')
        .eq('id', conversationId)
        .single();

      if (!conv) throw new Error("Conversa sem contato");

      // Salva no banco
      const { error } = await supabase
        .from('contacts')
        .update({ tags: newTags })
        .eq('id', conv.contact_id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-tags'] });
      toast.success('Tag adicionada');
    },
    onError: () => toast.error('Erro ao salvar tag'),
  });

  // 3. Remover Tag
  const removeTag = useMutation({
    mutationFn: async ({ tag }: { tag: string }) => {
      if (!conversationId) return;

      const currentTags = conversationTags.data || [];
      const newTags = currentTags.filter(t => t !== tag);

      const { data: conv } = await supabase
        .from('conversations')
        .select('contact_id')
        .eq('id', conversationId)
        .single();

      if (!conv) return;

      const { error } = await supabase
        .from('contacts')
        .update({ tags: newTags })
        .eq('id', conv.contact_id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-tags'] });
      toast.success('Tag removida');
    },
    onError: () => toast.error('Erro ao remover tag'),
  });

  return {
    // Mapeia as tags (strings) para objetos com cor
    tags: (conversationTags.data || []).map(tagName => {
      const predefined = PREDEFINED_TAGS.find(t => t.name === tagName);
      return {
        name: tagName,
        color: predefined ? predefined.color : '#64748b' // Cinza se for personalizada
      };
    }),
    isLoading: conversationTags.isLoading,
    addTag,
    removeTag,
    availableTags: PREDEFINED_TAGS // Lista para o dropdown
  };
};    