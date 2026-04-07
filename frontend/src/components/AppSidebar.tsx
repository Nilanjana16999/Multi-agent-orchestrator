import { LayoutDashboard, MessageSquare, Bot, Settings, Plus } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Agent Chat", url: "/chat", icon: MessageSquare },
];

const chatHistoryItems = [
  { title: "Schedule Team Sync", date: "Today" },
  { title: "Analyze Q2 Sales Data", date: "Today" },
  { title: "Draft API Documentation", date: "Yesterday" },
  { title: "Review Weekly Tasks", date: "Yesterday" },
  { title: "Brainstorm AI Features", date: "Previous 7 Days" },
  { title: "Setup Developer Environment", date: "Previous 7 Days" }
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();

  const handleNewChat = () => {
    window.dispatchEvent(new CustomEvent('new-chat'));
    navigate('/chat');
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="custom-scrollbar">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 py-4">
            {!collapsed ? (
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center glow-primary">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <span className="font-semibold text-sm text-gradient-primary">AgentHub</span>
                  <p className="text-[10px] text-muted-foreground font-mono">Multi-Agent AI</p>
                </div>
              </div>
            ) : (
              <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center glow-primary mx-auto">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <NavLink to={item.url} end className="hover:bg-muted/50" activeClassName="bg-muted text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Chat History Section (ChatGPT Style) */}
        <SidebarGroup className="mt-2">
          {!collapsed && <SidebarGroupLabel className="text-[10px] font-mono text-muted-foreground/60 mb-1 px-3">Recent Sessions</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem className="mb-2">
                <SidebarMenuButton onClick={handleNewChat} className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary transition-colors cursor-pointer border border-primary/20">
                  <Plus className="mr-2 h-4 w-4" />
                  {!collapsed && <span className="font-semibold">New Chat</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
              {chatHistoryItems.map((item, idx) => (
                <SidebarMenuItem key={idx}>
                  <SidebarMenuButton className="h-8 group hover:bg-secondary/40 transition-colors cursor-pointer text-muted-foreground/80 hover:text-foreground">
                    <MessageSquare className="mr-2 h-3 w-3 opacity-50 group-hover:opacity-100" />
                    {!collapsed && <span className="text-xs truncate">{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
      </SidebarContent>
      <SidebarFooter className="p-3 border-t border-border/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="text-muted-foreground hover:text-foreground">
              <Settings className="mr-2 h-4 w-4" />
              {!collapsed && <span>Settings</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
