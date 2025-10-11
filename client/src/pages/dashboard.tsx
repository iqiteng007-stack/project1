import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { DashboardStats, PatientsResponse, User } from "@shared/schema";
import { 
  Users, 
  Calendar, 
  AlertTriangle, 
  FileText, 
  UserPlus, 
  FilePlus, 
  Printer, 
  CalendarDays,
  Eye,
  TrendingUp,
  Activity
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: recentPatients, isLoading: patientsLoading } = useQuery<PatientsResponse>({
    queryKey: ['/api/patients', { limit: 5 }],
  });

  if (!user) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-700';
      case 'monitor': return 'bg-yellow-100 text-yellow-700';
      case 'critical': return 'bg-red-100 text-red-700';
      case 'discharged': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6" data-testid="dashboard-view">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Weekly Clinic Overview - Coronary/Hypertension/Heart Failure/Valvular Disease
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card 
          className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0"
          onClick={() => navigate('/patients')}
          data-testid="card-total-patients"
        >
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-100 mb-2 font-medium">Total Patients</p>
                <p className="text-4xl font-bold mb-3" data-testid="stat-total-patients">
                  {statsLoading ? '...' : stats?.totalPatients || 0}
                </p>
                <p className="text-xs text-blue-100 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Active in system
                </p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                <Users className="h-10 w-10" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0"
          onClick={() => navigate('/reports')}
          data-testid="card-reports-generated"
        >
          <CardContent className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-100 mb-2 font-medium">Reports Generated</p>
                <p className="text-4xl font-bold mb-3" data-testid="stat-reports-generated">
                  {statsLoading ? '...' : stats?.reportsGenerated || 0}
                </p>
                <p className="text-xs text-emerald-100">
                  Total in system
                </p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
                <FileText className="h-10 w-10" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Patients and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Patients */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Patients</CardTitle>
              <Button 
                variant="ghost" 
                onClick={() => navigate('/patients')}
                data-testid="button-view-all-patients"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {patientsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse">
                    <div className="bg-gray-200 p-6 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {(recentPatients?.patients?.length ?? 0) > 0 ? (
                  recentPatients?.patients?.map((patient: any) => (
                    <div 
                      key={patient.id} 
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors"
                      data-testid={`patient-card-${patient.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-primary/10 text-primary p-2 rounded-full">
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium" data-testid={`patient-name-${patient.id}`}>
                            {patient.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Age: {patient.age} | ID: {patient.registrationNo}
                          </p>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {patient.diagnosis}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(patient.status || 'stable')}>
                          {patient.status || 'stable'}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/patient-form/${patient.id}`)}
                          data-testid={`button-view-patient-${patient.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recent patients found</p>
                    <Button 
                      className="mt-4" 
                      onClick={() => navigate('/patient-form')}
                      data-testid="button-add-first-patient"
                    >
                      Add First Patient
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className="w-full justify-start" 
              onClick={() => navigate('/patient-form')}
              data-testid="button-new-patient-entry"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              New Patient Entry
            </Button>
            
            {((user as User)?.role === 'doctor' || (user as User)?.role === 'super_admin') && (
              <Button 
                variant="secondary" 
                className="w-full justify-start"
                onClick={() => navigate('/reports')}
                data-testid="button-generate-report"
              >
                <FilePlus className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            )}
            
            <Button 
              variant="secondary" 
              className="w-full justify-start"
              onClick={() => window.print()}
              data-testid="button-print-forms"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print Patient Forms
            </Button>
            
            <Button 
              variant="secondary" 
              className="w-full justify-start"
              onClick={() => navigate('/patients')}
              data-testid="button-weekly-schedule"
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              View All Patients
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
