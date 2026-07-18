import { useListJobs, getListJobsQueryKey, useDeleteJob } from "@workspace/api-client-react";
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
import { Loader2, Plus, Edit, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function CompanyJobsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useListJobs({
    page: 1,
    limit: 100
  }, {
    query: {
      queryKey: getListJobsQueryKey({ page: 1, limit: 100 })
    }
  });

  const deleteJob = useDeleteJob();

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this job posting? This cannot be undone.")) {
      deleteJob.mutate({ jobId: id }, {
        onSuccess: () => {
          toast({ title: "Job deleted successfully" });
          queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        },
        onError: () => {
          toast({ title: "Failed to delete job", variant: "destructive" });
        }
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <Badge className="bg-green-100 text-green-800 border-transparent hover:bg-green-100">Approved</Badge>;
      case 'REJECTED':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'PENDING':
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-transparent hover:bg-yellow-100">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Job Postings</h1>
          <p className="text-muted-foreground mt-2">Manage your active and pending job listings.</p>
        </div>
        <Button asChild>
          <Link href="/company/jobs/new">
            <Plus className="w-4 h-4 mr-2" />
            Post New Job
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <CardTitle className="text-lg">All Postings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !data || data.jobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6">
              <h3 className="text-lg font-medium text-gray-900">No jobs posted yet</h3>
              <p className="text-muted-foreground mt-1 mb-6">
                Get started by creating your first job posting to attract students.
              </p>
              <Button asChild>
                <Link href="/company/jobs/new">Post a Job</Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applicants</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-medium text-gray-900">
                      {job.title}
                    </TableCell>
                    <TableCell>{job.jobType}</TableCell>
                    <TableCell>{getStatusBadge(job.status)}</TableCell>
                    <TableCell>
                      <Link href={`/company/jobs/${job.id}/applicants`} className="flex items-center gap-2 hover:text-primary transition-colors">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{job.applicationCount || 0}</span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {format(new Date(job.deadline), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" asChild title="Applicants">
                          <Link href={`/company/jobs/${job.id}/applicants`}>
                            <Users className="w-4 h-4" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" asChild title="Edit">
                          <Link href={`/company/jobs/${job.id}/edit`}>
                            <Edit className="w-4 h-4" />
                          </Link>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(job.id)}
                          disabled={deleteJob.isPending}
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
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
