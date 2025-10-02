import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Calendar, 
  BarChart3, 
  Printer, 
  Settings, 
  Shield 
} from "lucide-react";
import bannerImage from "@assets/banner_1759378377534.jpeg";

const menuItems = [
  {
    title: "Main Menu",
    items: [
      { label: "Dashboard", path: "/", icon: LayoutDashboard, roles: ["super_admin", "doctor", "user"] },
      { label: "Patients", path: "/patients", icon: Users, roles: ["super_admin", "doctor", "user"] },
      { label: "New Patient", path: "/patient-form", icon: UserPlus, roles: ["super_admin", "doctor", "user"] },
    ]
  },
  {
    title: "Reports",
    items: [
      { label: "Analytics", path: "/reports", icon: BarChart3, roles: ["super_admin", "doctor"] },
      { label: "Print Reports", path: "/reports?tab=print", icon: Printer, roles: ["super_admin", "doctor"] },
    ]
  },
  {
    title: "Administration",
    items: [
      { label: "Users", path: "/user-management", icon: Shield, roles: ["super_admin"] },
      { label: "System", path: "/system-settings", icon: Settings, roles: ["super_admin"] },
    ]
  }
];

export function Sidebar() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();

  const hasAccess = (itemRoles: string[]) => {
    return user && itemRoles.includes((user as any)?.role);
  };

  return (
    <aside className="w-64 bg-card border-r border-border no-print" data-testid="sidebar">
      <nav className="p-4 space-y-2">
        {menuItems.map((section, sectionIndex) => (
          <div key={section.title}>
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {section.title}
              </h3>
            </div>
            
            {section.items.map((item) => {
              if (!hasAccess(item.roles)) return null;
              
              const isActive = location === item.path || 
                              (item.path !== "/" && location.startsWith(item.path));
              
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-left",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-secondary"
                  )}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
        
        {/* Banner image visible to all users */}
        <div className="mt-6" data-testid="banner-image">
          <img 
            src={bannerImage} 
            alt="DMCH Cardiology Banner" 
            className="w-full h-auto rounded-lg"
          />
        </div>
      </nav>
    </aside>
  );
}
