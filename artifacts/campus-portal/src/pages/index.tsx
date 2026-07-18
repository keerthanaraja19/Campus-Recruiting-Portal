import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  GraduationCap, 
  Building2, 
  Briefcase, 
  CheckCircle, 
  ShieldCheck, 
  ArrowRight,
  UserCircle
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-bold text-xl">
            <GraduationCap className="h-8 w-8" />
            Campus Portal
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button asChild>
                <Link href={user.role === 'student' ? '/student/jobs' : user.role === 'company' ? '/company/dashboard' : '/admin/dashboard'}>
                  Go to Dashboard <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-24 sm:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight mb-8">
            The bridge between <br />
            <span className="text-primary">Campus</span> and <span className="text-primary">Career</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            A unified placement platform connecting ambitious students with top-tier companies, managed seamlessly by university administrators.
          </p>
          {!user && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild>
                <Link href="/register/student" className="w-full sm:w-auto">I'm a Student</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/register/company" className="w-full sm:w-auto">I'm a Company</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-12">
          {/* For Students */}
          <div className="flex flex-col items-center text-center p-6 bg-white border rounded-2xl shadow-sm">
            <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6">
              <UserCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">For Students</h3>
            <p className="text-gray-600 mb-6">
              Browse approved job listings, track your application status, and secure your first professional role through university-vetted opportunities.
            </p>
            <ul className="text-left space-y-2 text-sm text-gray-600 mt-auto w-full">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Vetted opportunities</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> One-click applications</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Real-time status updates</li>
            </ul>
          </div>

          {/* For Companies */}
          <div className="flex flex-col items-center text-center p-6 bg-white border rounded-2xl shadow-sm">
            <div className="h-16 w-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-6">
              <Building2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">For Companies</h3>
            <p className="text-gray-600 mb-6">
              Post roles directly to the university talent pool. Review applicants, shortlist candidates, and find your next great hires.
            </p>
            <ul className="text-left space-y-2 text-sm text-gray-600 mt-auto w-full">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Targeted talent pool</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Applicant tracking</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Placement analytics</li>
            </ul>
          </div>

          {/* For Admins */}
          <div className="flex flex-col items-center text-center p-6 bg-white border rounded-2xl shadow-sm">
            <div className="h-16 w-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-6">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">For Administrators</h3>
            <p className="text-gray-600 mb-6">
              Maintain quality control over the placement process. Approve companies and jobs, and monitor placement statistics platform-wide.
            </p>
            <ul className="text-left space-y-2 text-sm text-gray-600 mt-auto w-full">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Approval workflows</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> System-wide analytics</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> User management</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      {!user && (
        <section className="py-20 bg-primary text-primary-foreground border-y border-primary-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold mb-8">Demo Access</h2>
            <div className="grid sm:grid-cols-3 gap-6 text-sm">
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                <div className="font-semibold text-lg mb-2">Student</div>
                <div className="opacity-80 font-mono">student@test.com</div>
                <div className="opacity-80 font-mono">student123</div>
              </div>
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                <div className="font-semibold text-lg mb-2">Company</div>
                <div className="opacity-80 font-mono">company@test.com</div>
                <div className="opacity-80 font-mono">company123</div>
              </div>
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                <div className="font-semibold text-lg mb-2">Admin</div>
                <div className="opacity-80 font-mono">admin / admin@portal.com</div>
                <div className="opacity-80 font-mono">admin123</div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
