import { NavLink } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  MessageSquare,
  Users,
  Phone,
  Calendar,
  Settings,
  History,
  CreditCard,
  UserCog,
  Inbox,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "./ui/button";
import { ModeToggle } from "@/components/mode-toggle"; // Importação do botão

const LOGO_LIGHT_PATH = "/logo.png";
const LOGO_DARK_PATH = "/logo-dark.png";

const menuItems = [
  {
    title: "Conversas",
    items: [
      { title: "Inbox", url: "/dashboard/inbox", icon: MessageSquare },
      { title: "Transferidas", url: "/dashboard/inbox-transferidas", icon: Inbox },
    ],
  },
  {
    title: "Gestão",
    items: [
      { title: "Contatos", url: "/dashboard/contatos", icon: Users },
      { title: "WhatsApp", url: "/dashboard/whatsapp", icon: Phone },
      { title: "Agendamentos", url: "/dashboard/agendamentos", icon: Calendar },
    ],
  },
  {
    title: "Configurações",
    items: [
      { title: "IA", url: "/dashboard/ia-config", icon: Settings },
      { title: "Usuários", url: "/dashboard/usuarios", icon: UserCog },
      { title: "Histórico", url: "/dashboard/historico", icon: History },
      { title: "Billing", url: "/dashboard/billing", icon: CreditCard },
    ],
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { signOut } = useAuth();
  const collapsed = state === "collapsed";

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "bg-primary/10 text-primary font-medium hover:bg-primary/20"
      : "hover:bg-accent";

  return (
    <Sidebar className={collapsed ? "w-14" : "w-64"} collapsible="icon">
      
      {/* CABEÇALHO COM LOGO (LIMPO) */}
      <SidebarHeader className="border-b p-4">
        {!collapsed && (
          <div className="flex items-center gap-2 transition-all duration-300">
            {/* Logo Clara (some no dark mode) */}
            <img 
              src={LOGO_LIGHT_PATH} 
              alt="Logo ImigraFlow" 
              className="h-12 w-auto object-contain dark:hidden" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            {/* Logo Escura (aparece no dark mode) */}
            <img 
              src={LOGO_DARK_PATH} 
              alt="Logo ImigraFlow" 
              className="h-12 w-auto object-contain hidden dark:block" 
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            {/* Opcional: Texto se a logo não tiver nome escrito */}
            {/* <span className="font-bold text-lg">ImigraFlow</span> */}
          </div>
        )}
        {collapsed && <MessageSquare className="h-6 w-6 text-primary mx-auto" />}
      </SidebarHeader>

      {/* CONTEÚDO DO MENU */}
      <SidebarContent>
        {menuItems.map((section) => (
          <SidebarGroup key={section.title}>
            {!collapsed && <SidebarGroupLabel>{section.title}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild tooltip={collapsed ? item.title : undefined}>
                      <NavLink to={item.url} end className={getNavCls}>
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* RODAPÉ COM BOTÃO DARK E SAIR */}
      <SidebarFooter className="border-t p-4 flex flex-col gap-4">
        
        {/* BOTÃO DARK MODE AQUI */}
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} transition-all`}>
            {!collapsed && <span className="text-sm font-medium text-muted-foreground">Tema</span>}
            <ModeToggle />
        </div>

        {/* BOTÃO SAIR */}
        <Button
          variant="ghost"
          onClick={signOut}
          className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          size={collapsed ? "icon" : "default"}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {!collapsed && "Sair"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}