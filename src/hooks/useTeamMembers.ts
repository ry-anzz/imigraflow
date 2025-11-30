import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface TeamMember {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
}

export const useTeamMembers = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["team-members", user?.id],
    queryFn: async () => {
      if (!user) return [];

      // First get the user's tenant_id
      const { data: profile } = await supabase
        .from("profiles")
        .select("tenant_id")
        .eq("id", user.id)
        .single();

      if (!profile) return [];

      // Get all users from the same tenant
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          full_name,
          email,
          user_roles!inner(role)
        `)
        .eq("user_roles.tenant_id", profile.tenant_id)
        .in("user_roles.role", ["atendente", "admin", "owner"])
        .neq("id", user.id); // Exclude current user

      if (error) throw error;

      return (data || []).map((member) => ({
        id: member.id,
        full_name: member.full_name,
        email: member.email,
        role: (member.user_roles as any)[0]?.role || "atendente",
      })) as TeamMember[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};
