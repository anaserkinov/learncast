import { Book, Users, Mic } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { getAppConfig } from "@/lib/app";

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
  useSidebar,
} from "@/lib/components/ui/sidebar";

const AppSidebar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const appConfig = getAppConfig();

  const menuItems = [
    {
      title: t('sidebar.lessons'),
      url: "/lessons",
      icon: Mic,
    },
    {
      title: t('sidebar.topics'),
      url: "/topics",
      icon: Book,
    },
    {
      title: t('sidebar.authors'),
      url: "/authors",
      icon: Users,
    },
  ];

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className={cn("border-b border-sidebar-border", collapsed ? "p-2" : "p-4")}>
        <div className={cn("flex items-center gap-3", collapsed ? "justify-center" : "")}>
          <img 
            src={appConfig.appLogo} 
            alt={appConfig.appName} 
            className={cn(
              "object-contain rounded-lg flex-shrink-0 transition-all duration-200",
              collapsed ? "h-10 w-10" : "h-10 w-10"
            )} 
          />
          {!collapsed && (
            <h1 className="text-lg font-bold bg-gradient-primary bg-clip-text text-transparent">
              {appConfig.appName}
            </h1>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t('sidebar.menu')}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                  >
                    <NavLink
                      to={item.url}
                      className={cn(
                        "flex items-center gap-3",
                        isActive(item.url) && "bg-sidebar-accent text-sidebar-accent-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AppSidebar;
