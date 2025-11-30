import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, LogOut, Crown, Shield, UserCheck } from 'lucide-react';

interface TenantInfo {
  id: string;
  name: string;
  slug: string;
}

interface UserRole {
  role: 'owner' | 'admin' | 'atendente';
}

const roleIcons = {
  owner: Crown,
  admin: Shield,
  atendente: UserCheck,
};

const roleLabels = {
  owner: 'Proprietário',
  admin: 'Administrador',
  atendente: 'Atendente',
};

const roleColors = {
  owner: 'bg-accent text-accent-foreground',
  admin: 'bg-primary text-primary-foreground',
  atendente: 'bg-secondary text-secondary-foreground',
};

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // Load user role and tenant info
      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role, tenant:tenants(id, name, slug)')
        .eq('user_id', user?.id)
        .single();

      if (roleData) {
        setUserRole({ role: roleData.role });
        setTenant(roleData.tenant as unknown as TenantInfo);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  const RoleIcon = userRole ? roleIcons[userRole.role] : Users;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">{tenant?.name || 'Dashboard'}</h1>
                <p className="text-xs text-muted-foreground">{tenant?.slug}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {userRole && (
                <Badge className={roleColors[userRole.role]}>
                  <RoleIcon className="h-3 w-3 mr-1" />
                  {roleLabels[userRole.role]}
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Bem-vindo ao Dashboard</h2>
          <p className="text-muted-foreground">
            Olá <span className="font-medium text-foreground">{user?.email}</span>, você está logado como{' '}
            <span className="font-medium text-foreground">{userRole && roleLabels[userRole.role]}</span>
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-elegant transition-all">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Empresa</CardTitle>
                <Building2 className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold mb-1">{tenant?.name}</p>
              <CardDescription>ID: {tenant?.id?.slice(0, 8)}...</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-elegant transition-all">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Sua Função</CardTitle>
                {userRole && <RoleIcon className="h-5 w-5 text-primary" />}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold mb-1">
                {userRole && roleLabels[userRole.role]}
              </p>
              <CardDescription>
                {userRole?.role === 'owner' && 'Acesso total à plataforma'}
                {userRole?.role === 'admin' && 'Gerencia usuários e configurações'}
                {userRole?.role === 'atendente' && 'Acesso limitado ao sistema'}
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-elegant transition-all">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Sistema</CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold mb-1">Multi-Tenant</p>
              <CardDescription>Isolamento completo de dados</CardDescription>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
            <CardDescription>
              Configure seu sistema e comece a usar a plataforma
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <div>
                <p className="font-medium">Configure seu perfil</p>
                <p className="text-sm text-muted-foreground">
                  Adicione informações da sua empresa e personalize seu workspace
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <div>
                <p className="font-medium">Convide usuários</p>
                <p className="text-sm text-muted-foreground">
                  Adicione membros da sua equipe com diferentes níveis de acesso
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <div>
                <p className="font-medium">Comece a usar</p>
                <p className="text-sm text-muted-foreground">
                  Explore as funcionalidades e adapte o sistema às suas necessidades
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;
