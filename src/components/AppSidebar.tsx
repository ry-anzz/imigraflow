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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "./ui/button";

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
      <SidebarHeader className="border-b p-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">AutoAtende</span>
          </div>
        )}
        {collapsed && <MessageSquare className="h-6 w-6 text-primary mx-auto" />}
      </SidebarHeader>

      <SidebarContent>
        {menuItems.map((section) => (
          <SidebarGroup key={section.title}>
            {!collapsed && <SidebarGroupLabel>{section.title}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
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

      <SidebarFooter className="border-t p-4">
        <Button
          variant="ghost"
          onClick={signOut}
          className="w-full justify-start"
          size={collapsed ? "icon" : "default"}
        >
          {!collapsed && "Sair"}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
