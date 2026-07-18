import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useLogout } from "@workspace/api-client-react";
import {
  Briefcase,
  Building,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Users,
  Building2,
  FileText
} from "lucide-react";

export function Shell({ children }: { children: ReactNode }) {
  const { user, logoutClient } = useAuth();
  const [location] = useLocation();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        logoutClient();
      }
    });
  };

  const getLinks = () => {
    if (!user) return [];
    
    if (user.role === "student") {
      return [
        { href: "/student/jobs", label: "Job Board", icon: <Briefcase className="w-4 h-4 mr-2" /> },
        { href: "/student/applications", label: "My Applications", icon: <FileText className="w-4 h-4 mr-2" /> },
      ];
    }
    
    if (user.role === "company") {
      return [
        { href: "/company/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
        { href: "/company/jobs", label: "My Postings", icon: <Briefcase className="w-4 h-4 mr-2" /> },
      ];
    }
    
    if (user.role === "admin") {
      return [
        { href: "/admin/dashboard", label: "Overview", icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
        { href: "/admin/jobs", label: "All Jobs", icon: <Briefcase className="w-4 h-4 mr-2" /> },
        { href: "/admin/students", label: "Students", icon: <Users className="w-4 h-4 mr-2" /> },
        { href: "/admin/companies", label: "Companies", icon: <Building2 className="w-4 h-4 mr-2" /> },
      ];
    }
    
    return [];
  };

  if (!user) {
    return <>{children}</>;
  }

  const links = getLinks();

  return (
    <div className="min-h-[100dvh] flex bg-gray-50/50">
      {/* Sidebar */}
      <div className="w-64 border-r bg-white flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <Link href="/" className="font-bold text-lg text-primary flex items-center gap-2">
            <GraduationCap className="w-6 h-6" />
            Campus Portal
          </Link>
        </div>
        
        <div className="flex-1 py-6 flex flex-col gap-1 px-4">
          {links.map((link) => {
            const isActive = location === link.href || location.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-gray-100">
          <div className="mb-4 px-2">
            <p className="text-sm font-medium text-gray-900">{user.name || user.username || 'User'}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Nav Header */}
        <div className="h-16 border-b bg-white flex items-center px-4 md:hidden justify-between">
          <Link href="/" className="font-bold text-lg text-primary flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Campus Portal
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="w-4 h-4 text-red-600" />
          </Button>
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
