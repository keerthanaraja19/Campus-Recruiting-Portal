import { useListMyApplications, getListMyApplicationsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { Loader2, FileText, ExternalLink } from "lucide-react";

export default function StudentApplicationsPage() {
  const { data: applications, isLoading } = useListMyApplications({
    query: {
      queryKey: getListMyApplicationsQueryKey()
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SELECTED':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-transparent">Selected</Badge>;
      case 'REJECTED':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'APPLIED':
      default:
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-transparent">Applied</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Applications</h1>
        <p className="text-muted-foreground mt-2">Track the status of jobs you've applied to.</p>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <CardTitle className="text-lg">Application History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !applications || applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No applications yet</h3>
              <p className="text-muted-foreground mt-1 max-w-sm mb-6">
                You haven't applied to any jobs yet. Browse the job board to find opportunities.
              </p>
              <Button asChild>
                <Link href="/student/jobs">Browse Jobs</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium text-gray-900">
                      {app.job.companyName}
                    </TableCell>
                    <TableCell>{app.job.title}</TableCell>
                    <TableCell>
                      {format(new Date(app.appliedDate), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(app.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/student/jobs/${app.jobId}`}>
                          View Job <ExternalLink className="w-3 h-3 ml-2" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
