import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar"; // Verifique se o caminho está correto
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UsageIndicator } from "@/components/UsageIndicator"; // Verifique o caminho
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProfileDialog } from "@/components/ProfileDialog"; // Verifique o caminho
import { User, LogOut } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  const getInitials = (name: string) => {
    return name ? name.substring(0, 2).toUpperCase() : "US";
  };

  const getUserDisplayName = () => {
    return user?.user_metadata?.display_name || user?.email?.split('@')[0] || "Usuário";
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background transition-colors duration-300">
        
        {/* Barra Lateral (Menu) */}
        <AppSidebar />
        
        {/* Conteúdo Principal */}
        <div className="flex flex-1 flex-col w-full min-w-0"> {/* min-w-0 evita overflow flex */}
          
          {/* Cabeçalho do Dashboard */}
          <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b bg-background/95 backdrop-blur px-4 md:px-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger /> {/* Botão Hambúrguer (Mobile/Desktop Toggle) */}
       
            </div>
            
            <div className="flex items-center gap-2 md:gap-4">
              <div className="hidden sm:block">
                <UsageIndicator />
              </div>

              {/* Informações do Usuário (Esconde no Mobile) */}
              <div className="hidden md:block text-right">
                <p className="text-sm font-medium">{getUserDisplayName()}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="cursor-pointer h-8 w-8 md:h-10 md:w-10 border border-border">
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {getInitials(getUserDisplayName())}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{getUserDisplayName()}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  
                  {/* Usage Indicator no menu Dropdown apenas para Mobile */}
                  <div className="sm:hidden px-2 py-1.5">
                     <UsageIndicator />
                  </div>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setProfileDialogOpen(true)} className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    {t("profile.edit")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut} className="text-destructive cursor-pointer focus:bg-destructive/10">
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("buttons.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Área de Conteúdo das Páginas */}
          <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>
      
      <ProfileDialog 
        open={profileDialogOpen} 
        onOpenChange={setProfileDialogOpen} 
      />
    </SidebarProvider>
  );
};