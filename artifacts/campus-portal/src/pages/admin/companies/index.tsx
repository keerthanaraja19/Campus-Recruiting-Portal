import { useListCompanies, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Loader2, Building2, Mail, Briefcase } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function AdminCompaniesPage() {
  const { data: companies, isLoading } = useListCompanies({
    query: {
      queryKey: getListCompaniesQueryKey()
    }
  });

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Partner Companies</h1>
        <p className="text-muted-foreground mt-2">Directory of all companies recruiting on the platform.</p>
      </div>

      <Card>
        <CardHeader className="border-b bg-gray-50/50">
          <div className="flex items-center gap-2 text-primary font-medium">
            <Building2 className="w-5 h-5" />
            <CardTitle className="text-lg">Company Directory ({companies?.length || 0})</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !companies || companies.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center p-6 text-muted-foreground">
              <p>No companies registered yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Contact Email</TableHead>
                  <TableHead className="text-right">Job Postings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 rounded bg-purple-50">
                          <AvatarFallback className="bg-purple-100 text-purple-700 text-xs font-semibold rounded">
                            {getInitials(company.companyName)}
                          </AvatarFallback>
                        </Avatar>
                        {company.companyName}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4 text-gray-400" />
                        {company.email}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary" className="font-mono gap-1">
                        <Briefcase className="w-3 h-3" />
                        {company.jobCount || 0}
                      </Badge>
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
