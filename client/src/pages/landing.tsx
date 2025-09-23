import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, FileText, Shield } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-primary text-primary-foreground p-4 rounded-2xl">
              <Heart className="h-12 w-12" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
            DMCH Cardiology
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Advanced Patient Management System for the Department of Cardiology, 
            Dhaka Medical College and Hospital
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="text-lg px-8 py-4"
            data-testid="button-login"
          >
            Sign In to Continue
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary p-3 rounded-lg w-fit">
                <Users className="h-8 w-8" />
              </div>
              <CardTitle>Patient Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Comprehensive patient data entry and management system with detailed medical history tracking
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary p-3 rounded-lg w-fit">
                <FileText className="h-8 w-8" />
              </div>
              <CardTitle>Medical Forms</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Digital cardiology clinic forms with automated validation and print capabilities
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary p-3 rounded-lg w-fit">
                <Shield className="h-8 w-8" />
              </div>
              <CardTitle>Role-Based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Secure access control with different permissions for administrators, doctors, and staff
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-primary/10 text-primary p-3 rounded-lg w-fit">
                <Heart className="h-8 w-8" />
              </div>
              <CardTitle>Medical Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Advanced reporting system with PDF export and comprehensive analytics dashboard
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Department Information */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Department of Cardiology</CardTitle>
            <CardDescription className="text-lg">
              Dhaka Medical College and Hospital
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Specializing in comprehensive cardiac care including:
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="bg-secondary p-3 rounded-lg">
                  <div className="font-medium">Coronary Disease</div>
                </div>
                <div className="bg-secondary p-3 rounded-lg">
                  <div className="font-medium">Hypertension</div>
                </div>
                <div className="bg-secondary p-3 rounded-lg">
                  <div className="font-medium">Heart Failure</div>
                </div>
                <div className="bg-secondary p-3 rounded-lg">
                  <div className="font-medium">Valvular Disease</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
