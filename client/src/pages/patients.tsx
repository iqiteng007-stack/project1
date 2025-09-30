import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { PatientsResponse, User } from "@shared/schema";
import { 
  Search, 
  Plus, 
  Download, 
  Eye, 
  Edit, 
  Printer, 
  Trash2,
  Users,
  Filter
} from "lucide-react";

export default function Patients() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  // Get URL search parameters
  const urlParams = new URLSearchParams(window.location.search);
  const initialStatus = urlParams.get('status') || '';
  const initialDate = urlParams.get('date') || '';
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [diagnosisFilter, setDiagnosisFilter] = useState("");
  const [dateFilter, setDateFilter] = useState(initialDate);
  const [page, setPage] = useState(1);
  
  // Clear URL parameters after loading filters
  useEffect(() => {
    if (initialStatus || initialDate) {
      window.history.replaceState({}, '', '/patients');
    }
  }, []);

  const { data: patientsData, isLoading, refetch } = useQuery<PatientsResponse>({
    queryKey: ['/api/patients', { 
      q: searchQuery, 
      status: statusFilter,
      diagnosis: diagnosisFilter,
      dateFrom: dateFilter,
      dateTo: dateFilter,
      page,
      limit: 10 
    }],
    queryFn: async ({ queryKey }) => {
      const [url, params] = queryKey as [string, Record<string, any>];
      const searchParams = new URLSearchParams();
      
      // Add non-empty params to search string
      Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
      
      const fullUrl = searchParams.toString() 
        ? `${url}?${searchParams.toString()}`
        : url;
        
      const res = await fetch(fullUrl, { credentials: 'include' });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-700';
      case 'monitor': return 'bg-yellow-100 text-yellow-700';
      case 'critical': return 'bg-red-100 text-red-700';
      case 'discharged': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value === 'all_status' ? '' : value);
    setPage(1);
  };

  const handleDiagnosisFilter = (value: string) => {
    setDiagnosisFilter(value === 'all_diagnoses' ? '' : value);
    setPage(1);
  };

  const handleDateFilter = (value: string) => {
    setDateFilter(value);
    setPage(1);
  };

  const columns = [
    {
      header: "ID",
      accessorKey: "registrationNo",
      cell: ({ row }: any) => (
        <span className="font-medium" data-testid={`patient-id-${row.original.id}`}>
          {row.original.registrationNo}
        </span>
      )
    },
    {
      header: "Patient Name",
      accessorKey: "name",
      cell: ({ row }: any) => (
        <div className="flex items-center space-x-3">
          <div className="bg-primary/10 text-primary p-2 rounded-full">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium" data-testid={`patient-name-${row.original.id}`}>
              {row.original.name}
            </p>
            <p className="text-sm text-muted-foreground">
              {row.original.address}
            </p>
          </div>
        </div>
      )
    },
    {
      header: "Age/Gender",
      cell: ({ row }: any) => (
        <span data-testid={`patient-age-gender-${row.original.id}`}>
          {row.original.age}/{row.original.gender}
        </span>
      )
    },
    {
      header: "Contact",
      accessorKey: "phone",
      cell: ({ row }: any) => (
        <span data-testid={`patient-phone-${row.original.id}`}>
          {row.original.phone || '-'}
        </span>
      )
    },
    {
      header: "Diagnosis",
      accessorKey: "diagnosis",
      cell: ({ row }: any) => (
        <span className="line-clamp-2" data-testid={`patient-diagnosis-${row.original.id}`}>
          {row.original.diagnosis}
        </span>
      )
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: any) => (
        <Badge 
          className={getStatusColor(row.original.status || 'stable')}
          data-testid={`patient-status-${row.original.id}`}
        >
          {row.original.status || 'stable'}
        </Badge>
      )
    },
    {
      header: "Last Visit",
      accessorKey: "visitDate",
      cell: ({ row }: any) => (
        <span className="text-muted-foreground" data-testid={`patient-visit-date-${row.original.id}`}>
          {new Date(row.original.visitDate).toLocaleDateString()}
        </span>
      )
    },
    {
      header: "Actions",
      cell: ({ row }: any) => (
        <div className="flex space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate(`/patient-form/${row.original.id}`)}
            data-testid={`button-view-patient-${row.original.id}`}
            title="View Patient"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate(`/patient-form/${row.original.id}?edit=true`)}
            data-testid={`button-edit-patient-${row.original.id}`}
            title="Edit Patient"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => window.print()}
            data-testid={`button-print-patient-${row.original.id}`}
            title="Print Record"
          >
            <Printer className="h-4 w-4" />
          </Button>
          {((user as User)?.role === 'doctor' || (user as User)?.role === 'super_admin') && (
            <Button 
              variant="ghost" 
              size="sm"
              className="text-destructive hover:text-destructive"
              data-testid={`button-delete-patient-${row.original.id}`}
              title="Delete Patient"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="p-6" data-testid="patients-view">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold mb-2">Patient Database</h1>
            <p className="text-muted-foreground">Manage and view patient records</p>
          </div>
          <div className="flex space-x-2">
            <Button 
              variant="secondary"
              onClick={() => window.print()}
              data-testid="button-export-data"
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button 
              onClick={() => navigate('/patient-form')}
              data-testid="button-new-patient"
            >
              <Plus className="mr-2 h-4 w-4" />
              New Patient
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Search Patients</label>
              <div className="relative">
                <Input
                  placeholder="Name, ID, Phone..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-patients"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Filter by Status</label>
              <Select value={statusFilter} onValueChange={handleStatusFilter}>
                <SelectTrigger data-testid="select-filter-status">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_status">All Status</SelectItem>
                  <SelectItem value="stable">Stable</SelectItem>
                  <SelectItem value="monitor">Monitor</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="discharged">Discharged</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Filter by Diagnosis</label>
              <Select value={diagnosisFilter} onValueChange={handleDiagnosisFilter}>
                <SelectTrigger data-testid="select-filter-diagnosis">
                  <SelectValue placeholder="All Diagnoses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_diagnoses">All Diagnoses</SelectItem>
                  <SelectItem value="hypertension">Hypertension</SelectItem>
                  <SelectItem value="coronary">Coronary Artery Disease</SelectItem>
                  <SelectItem value="heart failure">Heart Failure</SelectItem>
                  <SelectItem value="valvular">Valvular Disease</SelectItem>
                  <SelectItem value="congenital">Congenital Heart Disease</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Date Range</label>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => handleDateFilter(e.target.value)}
                data-testid="input-filter-date"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Table */}
      <Card>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={patientsData?.patients || []}
            isLoading={isLoading}
            pagination={{
              page,
              totalPages: patientsData?.totalPages || 1,
              total: patientsData?.total || 0,
              onPageChange: setPage
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
