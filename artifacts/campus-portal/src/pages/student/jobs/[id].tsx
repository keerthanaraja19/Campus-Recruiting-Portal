import { useGetJob, getGetJobQueryKey, useApplyToJob, getListMyApplicationsQueryKey } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Briefcase, Calendar, Loader2, DollarSign, Building2, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudentJobDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: job, isLoading, error } = useGetJob(id, {
    query: {
      enabled: !isNaN(id),
      queryKey: getGetJobQueryKey(id)
    }
  });

  const applyMutation = useApplyToJob();

  const handleApply = () => {
    applyMutation.mutate(
      { jobId: id },
      {
        onSuccess: () => {
          toast({
            title: "Application submitted",
            description: "You have successfully applied to this position.",
          });
          queryClient.invalidateQueries({ queryKey: getListMyApplicationsQueryKey() });
          setLocation("/student/applications");
        },
        onError: (err: any) => {
          toast({
            title: "Application failed",
            description: err.response?.data?.message || "You may have already applied to this job.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isNaN(id)) {
    return <div className="p-8 text-center text-red-500">Invalid Job ID</div>;
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-2/3 mb-2" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !job) {
    return <div className="p-8 text-center text-red-500">Failed to load job details.</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => window.history.back()} className="mb-4">
        &larr; Back
      </Button>

      <Card className="border-t-4 border-t-primary shadow-md">
        <CardHeader className="pb-6 border-b bg-gray-50/50">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div>
              <CardTitle className="text-3xl font-extrabold text-gray-900 mb-2">
                {job.title}
              </CardTitle>
              <div className="flex items-center text-primary font-semibold text-lg gap-2">
                <Building2 className="w-5 h-5" />
                {job.companyName}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-sm px-3 py-1">
                {job.jobType}
              </Badge>
              <Button 
                onClick={handleApply} 
                disabled={applyMutation.isPending}
                size="lg"
                className="font-semibold shadow-sm"
              >
                {applyMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4 mr-2" />
                )}
                Apply Now
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 text-gray-600 font-medium">
              <MapPin className="w-5 h-5 text-gray-400" />
              {job.location}
            </div>
            <div className="flex items-center gap-2 text-gray-600 font-medium">
              <DollarSign className="w-5 h-5 text-gray-400" />
              {job.salary}
            </div>
            <div className="flex items-center gap-2 text-gray-600 font-medium">
              <Calendar className="w-5 h-5 text-gray-400" />
              Deadline: {format(new Date(job.deadline), 'MMM d, yyyy')}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-8 space-y-8">
          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              Job Description
            </h3>
            <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
              {job.description}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              Eligibility
            </h3>
            <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap bg-blue-50/50 p-4 rounded-lg border border-blue-100">
              {job.eligibility}
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Required Skills</h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.split(',').map((skill, i) => (
                <Badge key={i} variant="outline" className="bg-gray-50 px-3 py-1 text-sm font-medium">
                  {skill.trim()}
                </Badge>
              ))}
            </div>
          </section>
        </CardContent>
        
        <CardFooter className="bg-gray-50 border-t p-6 flex justify-between items-center">
          <span className="text-sm text-gray-500">
            Posted on {format(new Date(job.createdAt), 'MMM d, yyyy')}
          </span>
          <Button 
            onClick={handleApply} 
            disabled={applyMutation.isPending}
            size="lg"
          >
            {applyMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Apply Now
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
