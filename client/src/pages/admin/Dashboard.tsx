import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Settings, FileText, Building2, ToggleLeft, Shield } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if ((user as any)?.role !== 'super_admin') {
    return (
      <div className="container mx-auto p-8">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Shield className="h-6 w-6" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You do not have permission to access the admin panel. Only super administrators can manage system configuration.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const adminModules = [
    {
      title: "Departments",
      description: "Manage departments, hospital information, and organizational structure",
      icon: Building2,
      path: "/admin/departments",
      color: "bg-blue-500",
      testId: "card-departments-admin"
    },
    {
      title: "Forms",
      description: "Configure form definitions, sections, and field structures",
      icon: FileText,
      path: "/admin/forms",
      color: "bg-green-500",
      testId: "card-forms-admin"
    },
    {
      title: "Features",
      description: "Toggle feature flags and manage system capabilities",
      icon: ToggleLeft,
      path: "/admin/features",
      color: "bg-purple-500",
      testId: "card-features-admin"
    },
    {
      title: "Settings",
      description: "Configure system-wide settings and parameters",
      icon: Settings,
      path: "/admin/settings",
      color: "bg-orange-500",
      testId: "card-settings-admin"
    }
  ];

  return (
    <div className="container mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2" data-testid="heading-admin-dashboard">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage system configuration, departments, forms, and features
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adminModules.map((module) => {
          const Icon = module.icon;
          return (
            <Card
              key={module.path}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => setLocation(module.path)}
              data-testid={module.testId}
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className={`${module.color} text-white p-3 rounded-lg`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle>{module.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {module.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  data-testid={`button-manage-${module.title.toLowerCase()}`}
                >
                  Manage {module.title}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-sm">Quick Info</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>• All configuration changes are saved to <code className="bg-background px-1 rounded">server/config/data.json</code></p>
          <p>• Changes take effect immediately without requiring server restart</p>
          <p>• Only super administrators can modify system configuration</p>
        </CardContent>
      </Card>
    </div>
  );
}
