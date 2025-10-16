import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useAutoLogout } from "@/hooks/useAutoLogout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Dashboard from "@/pages/dashboard";
import Patients from "@/pages/patients";
import PatientForm from "@/pages/patient-form";
import PatientDetail from "@/pages/patient-detail";
import Reports from "@/pages/reports";
import UserManagement from "@/pages/user-management";
import AdminDashboard from "@/pages/admin/Dashboard";
import DepartmentsEditor from "@/pages/admin/DepartmentsEditor";
import FormsEditor from "@/pages/admin/FormsEditor";
import FeatureManager from "@/pages/admin/FeatureManager";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Login} />
          <Route path="/login" component={Login} />
          <Route path="/forgot-password" component={ForgotPassword} />
          <Route path="/reset-password" component={ResetPassword} />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/patients" component={Patients} />
          <Route path="/patient/:id" component={PatientDetail} />
          <Route path="/patient-form" component={PatientForm} />
          <Route path="/patient-form/:id" component={PatientForm} />
          <Route path="/reports" component={Reports} />
          <Route path="/user-management" component={UserManagement} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/departments" component={DepartmentsEditor} />
          <Route path="/admin/forms" component={FormsEditor} />
          <Route path="/admin/features" component={FeatureManager} />
          <Route path="/admin/settings" component={FeatureManager} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Enable auto-logout for authenticated users
  useAutoLogout(isAuthenticated);

  if (isLoading || !isAuthenticated) {
    return <Router />;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <Router />
        </main>
        <Footer />
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AuthenticatedLayout />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
