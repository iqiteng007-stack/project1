import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Bell, Settings, LogOut } from "lucide-react";
import { User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import logoImage from "@assets/Logo_1760195859004.png";
import { MobileSidebar } from "@/components/layout/sidebar";

export function Header() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/logout");
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      window.location.href = "/login";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'doctor': return 'Doctor';
      case 'user': return 'User';
      default: return 'User';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-100 text-purple-700';
      case 'doctor': return 'bg-blue-100 text-blue-700';
      case 'user': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <header className="bg-card border-b border-border shadow-sm no-print" data-testid="header">
      <div className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4">
        <div className="flex items-center space-x-2 md:space-x-4">
          <MobileSidebar />
          <div className="w-14 h-14 md:w-20 md:h-20 flex items-center justify-center flex-shrink-0">
            <img 
              src={logoImage} 
              alt="Department of Cardiology Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-base md:text-xl font-semibold text-foreground">DMCH Cardiology</h1>
            <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">Patient Management System</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1 md:gap-4">
          {user ? (
            <div className="hidden sm:flex items-center space-x-2 bg-secondary px-3 py-2 rounded-lg">
              <div className="text-sm">
                <div className="font-medium" data-testid="user-display-name">
                  {(user as any).firstName} {(user as any).lastName}
                </div>
                <div className="text-xs text-muted-foreground">
                  {(user as any).email}
                </div>
              </div>
              <Badge 
                className={getRoleColor((user as any).role)}
                data-testid="user-role-badge"
              >
                {getRoleLabel((user as any).role)}
              </Badge>
            </div>
          ) : null}
          
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm"
              data-testid="button-notifications"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              data-testid="button-settings"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={handleLogout}
              data-testid="button-logout"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
