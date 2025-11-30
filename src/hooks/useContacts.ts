import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(100),
  phone_number: z
    .string()
    .min(10, "Telefone inválido")
    .regex(/^[0-9+\-\s()]+$/, "Telefone deve conter apenas números"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export type ContactFormData = z.infer<typeof contactSchema>;

export interface Contact {
  id: string;
  tenant_id: string;
  phone_number: string;
  name: string | null;
  email: string | null;
  tags: string[];
  notes: string | null;
  last_interaction_at: string | null;
  created_at: string;
}

export const useContacts = (search?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["contacts", search],
    queryFn: async () => {
      let query = supabase
        .from("contacts")
        .select("*")
        .order("name", { ascending: true, nullsFirst: false });

      if (search) {
        const searchTerm = `%${search}%`;
        query = query.or(
          `name.ilike.${searchTerm},phone_number.ilike.${searchTerm},email.ilike.${searchTerm}`
        );
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Contact[];
    },
    enabled: !!user,
  });

  const createContact = useMutation({
    mutationFn: async ({
      data,
      tenantId,
    }: {
      data: ContactFormData;
      tenantId: string;
    }) => {
      const { data: contact, error } = await supabase
        .from("contacts")
        .insert({
          tenant_id: tenantId,
          name: data.name,
          phone_number: data.phone_number,
          email: data.email || null,
          tags: data.tags || [],
          notes: data.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return contact;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast({
        title: "Contato criado",
        description: "O contato foi criado com sucesso.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar contato",
        description: error.message || "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const updateContact = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ContactFormData>;
    }) => {
      const { data: contact, error } = await supabase
        .from("contacts")
        .update({
          name: data.name,
          phone_number: data.phone_number,
          email: data.email || null,
          tags: data.tags,
          notes: data.notes,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return contact;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast({
        title: "Contato atualizado",
        description: "As alterações foram salvas.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar contato",
        description: "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const deleteContact = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contacts").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast({
        title: "Contato excluído",
        description: "O contato foi removido com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro ao excluir contato",
        description: "Tente novamente.",
        variant: "destructive",
      });
    },
  });

  return {
    contacts: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    createContact,
    updateContact,
    deleteContact,
  };
};
