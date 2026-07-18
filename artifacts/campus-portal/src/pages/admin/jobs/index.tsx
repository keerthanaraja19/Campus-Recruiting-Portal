import { useListJobs, getListJobsQueryKey, useApproveJob, useRejectJob, useDeleteJob } from "@workspace/api-client-react";
import { useState, useRef } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { Loader2, CheckCircle, XCircle, Trash2, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminJobsPage() {
  const [activeTab, setActiveTab] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useListJobs({
    status: activeTab,
    page: 1,
    limit: 100 // keep it simple, show 100
  }, {
    query: {
      queryKey: getListJobsQueryKey({ status: activeTab, page: 1, limit: 100 }),
      keepPreviousData: true
    }
  });

  const approveJob = useApproveJob();
  const rejectJob = useRejectJob();
  const deleteJob = useDeleteJob();

  const handleApprove = (id: number) => {
    approveJob.mutate({ jobId: id }, {
      onSuccess: () => {
        toast({ title: "Job approved successfully" });
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        // Also invalidate analytics
        queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
      },
      onError: () => toast({ title: "Failed to approve job", variant: "destructive" })
    });
  };

  const handleReject = (id: number) => {
    rejectJob.mutate({ jobId: id }, {
      onSuccess: () => {
        toast({ title: "Job rejected" });
        queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
        queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
      },
      onError: () => toast({ title: "Failed to reject job", variant: "destructive" })
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this job permanently?")) {
      deleteJob.mutate({ jobId: id }, {
        onSuccess: () => {
          toast({ title: "Job deleted" });
          queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
          queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
        },
        onError: () => toast({ title: "Failed to delete job", variant: "destructive" })
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Job Approvals</h1>
        <p className="text-muted-foreground mt-2">Review and manage company job postings.</p>
      </div>

      <Card>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <CardHeader className="border-b bg-gray-50/50 pb-0 pt-4 px-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="mb-[-1px] bg-transparent p-0 flex gap-4 h-10 border-none">
              <TabsTrigger 
                value="PENDING" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 pb-3"
              >
                Pending Review
              </TabsTrigger>
              <TabsTrigger 
                value="APPROVED" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 pb-3"
              >
                Approved
              </TabsTrigger>
              <TabsTrigger 
                value="REJECTED" 
                className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 pb-3"
              >
                Rejected
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading && !isFetching ? (
              <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : !data || data.jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center p-6 text-muted-foreground">
                <p>No jobs found in this category.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Posted Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="relative">
                  {isFetching && (
                    <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  )}
                  {data.jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-gray-400" />
                          {job.companyName}
                        </div>
                      </TableCell>
                      <TableCell>{job.title}</TableCell>
                      <TableCell>{job.location}</TableCell>
                      <TableCell>{format(new Date(job.createdAt), 'MMM d, yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {activeTab === 'PENDING' && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                                onClick={() => handleApprove(job.id)}
                                disabled={approveJob.isPending || rejectJob.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                onClick={() => handleReject(job.id)}
                                disabled={approveJob.isPending || rejectJob.isPending}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {activeTab === 'REJECTED' && (
                            <Button 
                                variant="outline" 
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                                onClick={() => handleApprove(job.id)}
                                disabled={approveJob.isPending || rejectJob.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-gray-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(job.id)}
                            disabled={deleteJob.isPending}
                            title="Delete Permanently"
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
        </Tabs>
      </Card>
    </div>
  );
}
