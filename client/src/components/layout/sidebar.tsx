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
        {menuItems.map((section) => (
          <div key={section.title}>
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {section.title}
              </h3>
            </div>
            
            {/* Banner for Administration Section */}
            {section.title === "Administration" && (
              <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="text-center">
                  <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    System Administration
                  </p>
                  <p className="text-[10px] text-blue-700 dark:text-blue-300">
                    Manage users and settings
                  </p>
                </div>
              </div>
            )}
            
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
      </nav>
    </aside>
  );
}
