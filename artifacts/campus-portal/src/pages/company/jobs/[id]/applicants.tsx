import { useListJobApplications, getListJobApplicationsQueryKey, useUpdateApplicationStatus, useGetJob, getGetJobQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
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
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function CompanyJobApplicantsPage() {
  const params = useParams();
  const id = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: job, isLoading: isJobLoading } = useGetJob(id, {
    query: {
      enabled: !isNaN(id),
      queryKey: getGetJobQueryKey(id)
    }
  });

  const { data: applicants, isLoading: isApplicantsLoading } = useListJobApplications(id, {
    query: {
      enabled: !isNaN(id),
      queryKey: getListJobApplicationsQueryKey(id)
    }
  });

  const updateStatus = useUpdateApplicationStatus();

  const handleStatusUpdate = (applicationId: number, status: 'SELECTED' | 'REJECTED') => {
    updateStatus.mutate(
      { applicationId, data: { status } },
      {
        onSuccess: () => {
          toast({ title: `Applicant marked as ${status.toLowerCase()}` });
          // Note: using precise invalidation by id, or invalidating the whole list
          queryClient.invalidateQueries({ queryKey: getListJobApplicationsQueryKey(id) });
        },
        onError: () => {
          toast({ title: "Failed to update status", variant: "destructive" });
        }
      }
    );
  };

  if (isNaN(id)) {
    return <div className="p-8 text-center text-red-500">Invalid Job ID</div>;
  }

  if (isJobLoading || isApplicantsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SELECTED':
        return <Badge className="bg-green-100 text-green-800 border-transparent">Selected</Badge>;
      case 'REJECTED':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'APPLIED':
      default:
        return <Badge className="bg-blue-100 text-blue-800 border-transparent">Applied</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button variant="link" className="p-0 h-auto" onClick={() => window.history.back()}>
              &larr; Back to jobs
            </Button>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Applicants for {job?.title}
          </h1>
          <p className="text-muted-foreground mt-2">
            Review and manage applications for this role.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Applicant List ({applicants?.length || 0})</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!applicants || applicants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <h3 className="text-lg font-medium text-gray-900">No applicants yet</h3>
              <p className="text-muted-foreground mt-1 mb-6">
                When students apply for this role, they will appear here.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Applied Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applicants.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium text-gray-900">
                      {app.student.name}
                    </TableCell>
                    <TableCell>{app.student.email}</TableCell>
                    <TableCell>
                      {format(new Date(app.appliedDate), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>{getStatusBadge(app.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {app.status === 'APPLIED' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                              onClick={() => handleStatusUpdate(app.id, 'SELECTED')}
                              disabled={updateStatus.isPending}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Select
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              onClick={() => handleStatusUpdate(app.id, 'REJECTED')}
                              disabled={updateStatus.isPending}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {app.status !== 'APPLIED' && (
                          <span className="text-sm text-muted-foreground italic">
                            Status finalized
                          </span>
                        )}
                      </div>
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
