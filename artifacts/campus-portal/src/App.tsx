import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/hooks/use-auth';
import { Shell } from '@/components/layout/shell';
import { ProtectedRoute } from '@/components/layout/protected-route';

// Pages
import LandingPage from '@/pages/index';
import LoginPage from '@/pages/login';
import StudentRegisterPage from '@/pages/register-student';
import CompanyRegisterPage from '@/pages/register-company';
import NotFound from '@/pages/not-found';

// Student Pages
import StudentJobsPage from '@/pages/student/jobs/index';
import StudentJobDetailPage from '@/pages/student/jobs/[id]';
import StudentApplicationsPage from '@/pages/student/applications/index';

// Company Pages
import CompanyDashboardPage from '@/pages/company/dashboard';
import CompanyJobsPage from '@/pages/company/jobs/index';
import CompanyJobNewPage from '@/pages/company/jobs/new';
import CompanyJobEditPage from '@/pages/company/jobs/[id]/edit';
import CompanyJobApplicantsPage from '@/pages/company/jobs/[id]/applicants';

// Admin Pages
import AdminDashboardPage from '@/pages/admin/dashboard';
import AdminJobsPage from '@/pages/admin/jobs/index';
import AdminStudentsPage from '@/pages/admin/students/index';
import AdminCompaniesPage from '@/pages/admin/companies/index';

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <Switch>
        {/* Public Routes */}
        <Route path="/" component={LandingPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/register/student" component={StudentRegisterPage} />
        <Route path="/register/company" component={CompanyRegisterPage} />

        {/* Student Routes */}
        <Route path="/student/jobs">
          <ProtectedRoute allowedRoles={['student']}>
            <StudentJobsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/student/jobs/:id">
          <ProtectedRoute allowedRoles={['student']}>
            <StudentJobDetailPage />
          </ProtectedRoute>
        </Route>
        <Route path="/student/applications">
          <ProtectedRoute allowedRoles={['student']}>
            <StudentApplicationsPage />
          </ProtectedRoute>
        </Route>

        {/* Company Routes */}
        <Route path="/company/dashboard">
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyDashboardPage />
          </ProtectedRoute>
        </Route>
        <Route path="/company/jobs">
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyJobsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/company/jobs/new">
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyJobNewPage />
          </ProtectedRoute>
        </Route>
        <Route path="/company/jobs/:id/edit">
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyJobEditPage />
          </ProtectedRoute>
        </Route>
        <Route path="/company/jobs/:id/applicants">
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyJobApplicantsPage />
          </ProtectedRoute>
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/dashboard">
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin/jobs">
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminJobsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin/students">
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminStudentsPage />
          </ProtectedRoute>
        </Route>
        <Route path="/admin/companies">
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminCompaniesPage />
          </ProtectedRoute>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
