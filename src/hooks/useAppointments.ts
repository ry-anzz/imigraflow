import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Appointment {
  id: string;
  tenant_id: string;
  contact_id: string;
  conversation_id: string;
  scheduled_for: string;
  service_type: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  contacts?: {
    id: string;
    name: string | null;
    phone_number: string;
    email: string | null;
  };
}

export interface AppointmentFilters {
  status?: string;
  search?: string;
}

export const useAppointments = (filters?: AppointmentFilters) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['appointments', filters],
    queryFn: async () => {
      let query = supabase
        .from('appointments' as any)
        .select('*')
        .order('scheduled_for', { ascending: true });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      if (filters?.search) {
        query = query.or(`notes.ilike.%${filters.search}%,service_type.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Fetch contacts separately
      const appointmentsWithContacts = await Promise.all(
        (data || []).map(async (appointment: any) => {
          const { data: contact } = await supabase
            .from('contacts')
            .select('id, name, phone_number, email')
            .eq('id', appointment.contact_id)
            .maybeSingle();

          return { ...appointment, contacts: contact };
        })
      );

      return appointmentsWithContacts as Appointment[];
    },
    enabled: !!user,
  });
};

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (params: {
      contact_id: string;
      conversation_id: string;
      scheduled_for: Date;
      service_type?: string;
      notes?: string;
    }) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user?.id)
        .single();

      if (!profile) throw new Error('Profile not found');

      const { error } = await supabase
        .from('appointments' as any)
        .insert({
          tenant_id: profile.tenant_id,
          contact_id: params.contact_id,
          conversation_id: params.conversation_id,
          scheduled_for: params.scheduled_for.toISOString(),
          service_type: params.service_type,
          notes: params.notes,
          status: 'pending',
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento criado com sucesso');
    },
    onError: (error: Error) => {
      console.error('Error creating appointment:', error);
      toast.error('Erro ao criar agendamento');
    },
  });
};

export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      scheduled_for?: Date;
      service_type?: string;
      status?: string;
      notes?: string;
    }) => {
      const updateData: any = {};
      
      if (params.scheduled_for) {
        updateData.scheduled_for = params.scheduled_for.toISOString();
      }
      if (params.service_type !== undefined) {
        updateData.service_type = params.service_type;
      }
      if (params.status) {
        updateData.status = params.status;
      }
      if (params.notes !== undefined) {
        updateData.notes = params.notes;
      }

      const { error } = await supabase
        .from('appointments' as any)
        .update(updateData)
        .eq('id', params.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento atualizado');
    },
    onError: (error: Error) => {
      console.error('Error updating appointment:', error);
      toast.error('Erro ao atualizar agendamento');
    },
  });
};

export const useDeleteAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      const { error } = await supabase
        .from('appointments' as any)
        .delete()
        .eq('id', appointmentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Agendamento removido');
    },
    onError: (error: Error) => {
      console.error('Error deleting appointment:', error);
      toast.error('Erro ao remover agendamento');
    },
  });
};
