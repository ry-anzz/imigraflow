import { supabase } from '@/integrations/supabase/client';

/**
 * Verifica se um email já está cadastrado no sistema
 */
export const checkEmailExists = async (email: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('email')
      .eq('email', email.toLowerCase())
      .maybeSingle();
    
    if (error) {
      console.error('Erro ao verificar email:', error);
      return false;
    }
    
    return !!data;
  } catch (error) {
    console.error('Erro ao verificar email:', error);
    return false;
  }
};

/**
 * Verifica se uma empresa com o mesmo nome já está cadastrada
 */
export const checkCompanyExists = async (companyName: string): Promise<boolean> => {
  try {
    // Gera o slug da mesma forma que a função handle_new_user faz
    const slug = companyName
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    
    const { data, error } = await supabase
      .from('tenants')
      .select('id, name, slug')
      .or(`slug.like.${slug}%,name.ilike.${companyName}`)
      .maybeSingle();
    
    if (error) {
      console.error('Erro ao verificar empresa:', error);
      return false;
    }
    
    return !!data;
  } catch (error) {
    console.error('Erro ao verificar empresa:', error);
    return false;
  }
};
