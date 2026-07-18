import { useListJobs, getListJobsQueryKey } from "@workspace/api-client-react";
import { Link, useSearch } from "wouter";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Briefcase, Calendar, Search, Loader2, DollarSign } from "lucide-react";
import { useState, useEffect } from "react";
import { format } from "date-fns";

export default function StudentJobsPage() {
  const [searchParams] = useSearch();
  const urlParams = new URLSearchParams(searchParams);
  
  const [search, setSearch] = useState(urlParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [page, setPage] = useState(Number(urlParams.get("page")) || 1);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const { data, isLoading } = useListJobs(
    { 
      status: "APPROVED", 
      search: debouncedSearch,
      page,
      limit: 10
    },
    {
      query: {
        queryKey: getListJobsQueryKey({ status: "APPROVED", search: debouncedSearch, page, limit: 10 }),
        keepPreviousData: true
      }
    }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Job Board</h1>
        <p className="text-muted-foreground mt-2">Browse and apply to vetted opportunities from top companies.</p>
      </div>

      {/* Filters/Search */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by job title, company, or skills..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : data?.jobs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No jobs found</h3>
            <p className="text-muted-foreground mt-1 max-w-sm">
              We couldn't find any approved jobs matching your search criteria. Check back later or clear your filters.
            </p>
            {debouncedSearch && (
              <Button variant="link" onClick={() => setSearch("")} className="mt-2">
                Clear Search
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {data?.jobs.map((job) => (
              <Card key={job.id} className="hover-elevate transition-shadow overflow-hidden flex flex-col">
                <CardHeader className="pb-3 border-b bg-gray-50/50">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl mb-1 line-clamp-1" title={job.title}>
                        <Link href={`/student/jobs/${job.id}`} className="hover:underline">
                          {job.title}
                        </Link>
                      </CardTitle>
                      <div className="text-sm font-medium text-primary">
                        {job.companyName}
                      </div>
                    </div>
                    <Badge variant="secondary" className="whitespace-nowrap ml-2">
                      {job.jobType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="py-4 flex-1">
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="truncate" title={job.location}>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="truncate" title={job.salary}>{job.salary}</span>
                    </div>
                    <div className="flex items-center gap-1.5 col-span-2">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>Deadline: {format(new Date(job.deadline), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {job.description}
                  </div>
                </CardContent>
                <CardFooter className="pt-0 pb-4 border-t pt-4 bg-gray-50/30">
                  <Button asChild className="w-full">
                    <Link href={`/student/jobs/${job.id}`}>View Details & Apply</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <div className="text-sm font-medium">
                Page {page} of {data.totalPages}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
