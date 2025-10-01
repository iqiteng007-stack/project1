import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { generatePDF } from "@/lib/pdf-utils";
import { isUnauthorizedError } from "@/lib/authUtils";
import { DashboardStats, ReportsResponse, User } from "@shared/schema";
import { 
  BarChart3, 
  FileText, 
  Download, 
  Eye, 
  Share, 
  Users, 
  Heart,
  TrendingUp,
  Activity,
  Calendar,
  CheckCircle,
  Printer
} from "lucide-react";

export default function Reports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  
  // Get tab from URL query params
  const searchParams = new URLSearchParams(window.location.search);
  const urlTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(urlTab || 'generate');
  const [reportType, setReportType] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [includeDemo, setIncludeDemo] = useState(false);
  const [includeOutcomes, setIncludeOutcomes] = useState(false);
  const [includeFinancial, setIncludeFinancial] = useState(false);
  const [includeQuality, setIncludeQuality] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const { data: reportsData, isLoading: reportsLoading } = useQuery<ReportsResponse>({
    queryKey: ['/api/reports'],
  });

  const { data: quickStats } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  const generateReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
      return apiRequest('POST', '/api/reports', reportData);
    },
    onSuccess: () => {
      toast({
        title: "Report Generated",
        description: "Your report has been generated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/reports'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive",
      });
    },
  });

  const handleGenerateReport = async () => {
    if (!reportType) {
      toast({
        title: "Validation Error",
        description: "Please select a report type",
        variant: "destructive",
      });
      return;
    }

    try {
      // Fetch data to generate report content
      const dateRangeParams = {
        from: fromDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        to: toDate || new Date().toISOString().split('T')[0]
      };

      // Fetch diagnosis stats and patient data
      const diagnosisResponse = await fetch(`/api/dashboard/diagnosis-stats?from=${dateRangeParams.from}&to=${dateRangeParams.to}`);
      const diagnosisData = await diagnosisResponse.json();
      
      const patientsResponse = await fetch(`/api/patients?dateFrom=${dateRangeParams.from}&dateTo=${dateRangeParams.to}&limit=1000`);
      const patientsData = await patientsResponse.json();

      // Generate content based on report type
      let content = generateReportContent(reportType, diagnosisData, patientsData, {
        includeDemographics: includeDemo,
        includeTreatmentOutcomes: includeOutcomes,
        includeFinancialData: includeFinancial,
        includeQualityMetrics: includeQuality
      });

      const reportData = {
        title: `${reportType.replace('_', ' ').toUpperCase()} - ${new Date().toLocaleDateString()}`,
        type: reportType,
        content: content,
        dateRange: dateRangeParams,
        filters: {
          includeDemographics: includeDemo,
          includeTreatmentOutcomes: includeOutcomes,
          includeFinancialData: includeFinancial,
          includeQualityMetrics: includeQuality
        }
      };

      generateReportMutation.mutate(reportData);
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "Error",
        description: "Failed to generate report content",
        variant: "destructive",
      });
    }
  };

  const generateReportContent = (type: string, diagnosisData: any, patientsData: any, filters: any) => {
    let content = `Report Generated: ${new Date().toLocaleString()}\n`;
    content += `Date Range: ${fromDate || 'Last 30 days'} to ${toDate || 'Today'}\n\n`;

    if (type === 'diagnosis_stats') {
      content += `=== DIAGNOSIS STATISTICS ===\n\n`;
      content += `Total Patients in Period: ${patientsData.total || 0}\n\n`;
      
      if (diagnosisData && diagnosisData.length > 0) {
        content += `Diagnosis Breakdown:\n`;
        diagnosisData.forEach((item: any) => {
          content += `  • ${item.diagnosis}: ${item.count} patients (${item.percentage}%)\n`;
        });
      } else {
        content += `No diagnosis data available for the selected period.\n`;
      }
    } else if (type === 'patient_summary') {
      content += `=== PATIENT SUMMARY REPORT ===\n\n`;
      content += `Total Patients: ${patientsData.total || 0}\n\n`;
      
      if (patientsData.patients && patientsData.patients.length > 0) {
        const statusCounts = patientsData.patients.reduce((acc: any, p: any) => {
          acc[p.status] = (acc[p.status] || 0) + 1;
          return acc;
        }, {});
        
        content += `Status Distribution:\n`;
        Object.entries(statusCounts).forEach(([status, count]) => {
          content += `  • ${status}: ${count} patients\n`;
        });
        
        content += `\nRecent Patients:\n`;
        patientsData.patients.slice(0, 10).forEach((p: any, index: number) => {
          content += `${index + 1}. ${p.fullName} - ${p.diagnosis} (${p.status})\n`;
        });
      }
    } else if (type === 'treatment_analysis') {
      content += `=== TREATMENT ANALYSIS REPORT ===\n\n`;
      content += `Total Patients Analyzed: ${patientsData.total || 0}\n\n`;
      
      if (patientsData.patients && patientsData.patients.length > 0) {
        const withTreatment = patientsData.patients.filter((p: any) => p.treatmentPlan).length;
        content += `Patients with Treatment Plans: ${withTreatment}\n`;
        content += `Patients without Treatment Plans: ${patientsData.total - withTreatment}\n\n`;
        
        const riskLevels = patientsData.patients.reduce((acc: any, p: any) => {
          if (p.riskFactors && p.riskFactors.length > 0) {
            const level = p.riskFactors.length >= 3 ? 'High' : p.riskFactors.length >= 1 ? 'Medium' : 'Low';
            acc[level] = (acc[level] || 0) + 1;
          }
          return acc;
        }, {});
        
        content += `Risk Level Distribution:\n`;
        Object.entries(riskLevels).forEach(([level, count]) => {
          content += `  • ${level} Risk: ${count} patients\n`;
        });
      }
    } else if (type === 'financial_report') {
      content += `=== FINANCIAL REPORT ===\n\n`;
      content += `Total Patients in Period: ${patientsData.total || 0}\n\n`;
      content += `Note: Financial data tracking not yet implemented.\n`;
      content += `This report will include billing, treatment costs, and revenue analysis.\n`;
    }

    // Add filter information
    content += `\n=== APPLIED FILTERS ===\n`;
    if (filters.includeDemographics) content += `✓ Demographics included\n`;
    if (filters.includeTreatmentOutcomes) content += `✓ Treatment outcomes included\n`;
    if (filters.includeFinancialData) content += `✓ Financial data included\n`;
    if (filters.includeQualityMetrics) content += `✓ Quality metrics included\n`;

    // Add demographics if filter is enabled
    if (filters.includeDemographics && patientsData.patients && patientsData.patients.length > 0) {
      content += `\n=== DEMOGRAPHICS ===\n`;
      const genderCounts = patientsData.patients.reduce((acc: any, p: any) => {
        acc[p.gender] = (acc[p.gender] || 0) + 1;
        return acc;
      }, {});
      
      content += `Gender Distribution:\n`;
      Object.entries(genderCounts).forEach(([gender, count]) => {
        content += `  • ${gender}: ${count} patients\n`;
      });
      
      const ages = patientsData.patients
        .map((p: any) => p.age)
        .filter((age: any) => age !== null && age !== undefined);
      
      if (ages.length > 0) {
        const avgAge = ages.reduce((a: number, b: number) => a + b, 0) / ages.length;
        const minAge = Math.min(...ages);
        const maxAge = Math.max(...ages);
        content += `\nAge Statistics:\n`;
        content += `  • Average Age: ${avgAge.toFixed(1)} years\n`;
        content += `  • Age Range: ${minAge} - ${maxAge} years\n`;
      }
    }

    content += `\n--- End of Report ---`;
    return content;
  };

  const handleExportPDF = async () => {
    try {
      const reportContent = {
        title: "Medical Report",
        date: new Date().toLocaleDateString(),
        content: "Report content will be generated here based on the selected filters and data."
      };
      
      await generatePDF(reportContent, `medical-report-${Date.now()}.pdf`);
      
      toast({
        title: "PDF Exported",
        description: "Report has been exported as PDF",
      });
    } catch (error) {
      toast({
        title: "Export Error",
        description: "Failed to export PDF",
        variant: "destructive",
      });
    }
  };

  const handleViewReport = (report: any) => {
    setSelectedReport(report);
    setIsViewDialogOpen(true);
  };

  const handleDownloadReport = async (report: any) => {
    try {
      const reportContent = {
        title: report.title,
        date: new Date(report.createdAt).toLocaleDateString(),
        content: report.content || "Report details would be displayed here.",
        type: report.type,
        dateRange: report.dateRange
      };
      
      await generatePDF(reportContent, `${report.title.replace(/\s+/g, '-')}.pdf`);
      
      toast({
        title: "Download Complete",
        description: `${report.title} has been downloaded`,
      });
    } catch (error) {
      toast({
        title: "Download Error",
        description: "Failed to download report",
        variant: "destructive",
      });
    }
  };

  const handleShareReport = (report: any) => {
    const reportUrl = `${window.location.origin}/reports/${report.id}`;
    
    navigator.clipboard.writeText(reportUrl).then(() => {
      toast({
        title: "Link Copied",
        description: "Report link copied to clipboard",
      });
    }).catch(() => {
      toast({
        title: "Share Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    });
  };

  const handlePrintReport = (report: any) => {
    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    if (!printWindow) {
      toast({
        title: "Print Error",
        description: "Please allow pop-ups to print reports",
        variant: "destructive",
      });
      return;
    }

    // Format the report content for printing
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${report.title}</title>
          <style>
            @page {
              size: A4;
              margin: 2cm;
            }
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
            }
            h1 {
              color: #1a56db;
              border-bottom: 3px solid #1a56db;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .meta-info {
              background: #f3f4f6;
              padding: 15px;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            .meta-info p {
              margin: 5px 0;
            }
            .content {
              white-space: pre-wrap;
              background: #fff;
              padding: 15px;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
            }
            .filters {
              margin: 15px 0;
            }
            .filter-tag {
              display: inline-block;
              background: #dbeafe;
              color: #1e40af;
              padding: 4px 12px;
              border-radius: 4px;
              margin-right: 8px;
              margin-bottom: 8px;
              font-size: 14px;
            }
            @media print {
              body {
                padding: 0;
              }
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <h1>${report.title}</h1>
          
          <div class="meta-info">
            <p><strong>Report Type:</strong> ${report.type?.replace('_', ' ') || 'N/A'}</p>
            <p><strong>Generated On:</strong> ${new Date(report.createdAt).toLocaleString()}</p>
            ${report.dateRange ? `
              <p><strong>Date Range:</strong> ${report.dateRange.from} to ${report.dateRange.to}</p>
            ` : ''}
          </div>

          ${report.filters && Object.keys(report.filters).length > 0 ? `
            <div class="filters">
              <strong>Applied Filters:</strong><br>
              ${report.filters.includeDemographics ? '<span class="filter-tag">Demographics</span>' : ''}
              ${report.filters.includeTreatmentOutcomes ? '<span class="filter-tag">Treatment Outcomes</span>' : ''}
              ${report.filters.includeFinancialData ? '<span class="filter-tag">Financial Data</span>' : ''}
              ${report.filters.includeQualityMetrics ? '<span class="filter-tag">Quality Metrics</span>' : ''}
            </div>
          ` : ''}

          <div class="content">
            ${report.content || 'No content available'}
          </div>

          <div class="no-print" style="margin-top: 20px; text-align: center;">
            <button onclick="window.print()" style="padding: 10px 20px; background: #1a56db; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
              Print Report
            </button>
            <button onclick="window.close()" style="padding: 10px 20px; background: #6b7280; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; margin-left: 10px;">
              Close
            </button>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // Auto-print after content loads
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };

    toast({
      title: "Print Preview Opened",
      description: "Report opened in new window for printing",
    });
  };

  if ((user as User)?.role === 'user') {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
              <p className="text-muted-foreground">
                Report generation is only available for doctors and administrators.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6" data-testid="reports-view">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold mb-2">Reports & Analytics</h1>
        <p className="text-muted-foreground">Generate and view clinic reports</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="generate" data-testid="tab-generate">
            <BarChart3 className="mr-2 h-4 w-4" />
            Generate Report
          </TabsTrigger>
          <TabsTrigger value="print" data-testid="tab-print">
            <Printer className="mr-2 h-4 w-4" />
            Print Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generate">
          {/* Report Generation and Quick Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Report Generation */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Generate Report
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Report Type</label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger data-testid="select-report-type">
                    <SelectValue placeholder="Select Report Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly_summary">Weekly Clinic Summary</SelectItem>
                    <SelectItem value="patient_records">Patient Records Report</SelectItem>
                    <SelectItem value="diagnosis_stats">Diagnosis Statistics</SelectItem>
                    <SelectItem value="treatment_outcomes">Treatment Outcomes</SelectItem>
                    <SelectItem value="financial_summary">Financial Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Date Range</label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger data-testid="select-date-range">
                    <SelectValue placeholder="Select Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">From Date</label>
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  data-testid="input-from-date"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">To Date</label>
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  data-testid="input-to-date"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Additional Filters</label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="demo" 
                    checked={includeDemo}
                    onCheckedChange={(checked) => setIncludeDemo(!!checked)}
                    data-testid="checkbox-include-demographics"
                  />
                  <label htmlFor="demo" className="text-sm">Include demographic analysis</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="outcomes" 
                    checked={includeOutcomes}
                    onCheckedChange={(checked) => setIncludeOutcomes(!!checked)}
                    data-testid="checkbox-include-outcomes"
                  />
                  <label htmlFor="outcomes" className="text-sm">Include treatment outcomes</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="financial" 
                    checked={includeFinancial}
                    onCheckedChange={(checked) => setIncludeFinancial(!!checked)}
                    data-testid="checkbox-include-financial"
                  />
                  <label htmlFor="financial" className="text-sm">Include financial data</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="quality" 
                    checked={includeQuality}
                    onCheckedChange={(checked) => setIncludeQuality(!!checked)}
                    data-testid="checkbox-include-quality"
                  />
                  <label htmlFor="quality" className="text-sm">Include quality metrics</label>
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <Button 
                onClick={handleGenerateReport}
                disabled={generateReportMutation.isPending}
                data-testid="button-generate-report"
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                {generateReportMutation.isPending ? 'Generating...' : 'Generate Report'}
              </Button>
              <Button 
                variant="secondary"
                onClick={handleExportPDF}
                data-testid="button-export-pdf"
              >
                <FileText className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-lg font-semibold" data-testid="quick-stat-patients">
                  {quickStats?.totalPatients || 0}
                </p>
              </div>
              <Users className="h-6 w-6 text-primary" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Critical Cases</p>
                <p className="text-lg font-semibold" data-testid="quick-stat-critical">
                  {quickStats?.criticalCases || 0}
                </p>
              </div>
              <Heart className="h-6 w-6 text-red-600" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Today's Visits</p>
                <p className="text-lg font-semibold" data-testid="quick-stat-today">
                  {quickStats?.todayAppointments || 0}
                </p>
              </div>
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Reports Generated</p>
                <p className="text-lg font-semibold" data-testid="quick-stat-reports">
                  {quickStats?.reportsGenerated || 0}
                </p>
              </div>
              <FileText className="h-6 w-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {reportsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse">
                  <div className="bg-gray-200 p-8 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="flex space-x-2">
                    <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : reportsData?.reports && reportsData.reports.length > 0 ? (
            <div className="space-y-4">
              {reportsData.reports.map((report: any) => (
                <div 
                  key={report.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary/50 transition-colors"
                  data-testid={`report-card-${report.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-lg">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-medium" data-testid={`report-title-${report.id}`}>
                        {report.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Generated on {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleViewReport(report)}
                      data-testid={`button-view-report-${report.id}`}
                      title="View Report"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDownloadReport(report)}
                      data-testid={`button-download-report-${report.id}`}
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleShareReport(report)}
                      data-testid={`button-share-report-${report.id}`}
                      title="Share"
                    >
                      <Share className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No reports generated yet</p>
              <Button 
                className="mt-4" 
                onClick={handleGenerateReport}
                disabled={!reportType}
                data-testid="button-generate-first-report"
              >
                Generate Your First Report
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Report Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedReport?.title}</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Report Type</p>
                  <p className="font-medium capitalize">{selectedReport.type?.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Generated On</p>
                  <p className="font-medium">{new Date(selectedReport.createdAt).toLocaleDateString()}</p>
                </div>
                {selectedReport.dateRange && (
                  <>
                    <div>
                      <p className="text-muted-foreground">From Date</p>
                      <p className="font-medium">{selectedReport.dateRange.from}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">To Date</p>
                      <p className="font-medium">{selectedReport.dateRange.to}</p>
                    </div>
                  </>
                )}
              </div>
              
              {selectedReport.filters && Object.keys(selectedReport.filters).length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Applied Filters</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedReport.filters.includeDemographics && (
                      <span className="px-2 py-1 bg-secondary rounded text-xs">Demographics</span>
                    )}
                    {selectedReport.filters.includeTreatmentOutcomes && (
                      <span className="px-2 py-1 bg-secondary rounded text-xs">Treatment Outcomes</span>
                    )}
                    {selectedReport.filters.includeFinancialData && (
                      <span className="px-2 py-1 bg-secondary rounded text-xs">Financial Data</span>
                    )}
                    {selectedReport.filters.includeQualityMetrics && (
                      <span className="px-2 py-1 bg-secondary rounded text-xs">Quality Metrics</span>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground mb-2">Report Content</p>
                <div className="p-4 bg-secondary/50 rounded-lg">
                  <p className="text-sm whitespace-pre-wrap">
                    {selectedReport.content || "Report data will be displayed here based on the generated analytics and insights."}
                  </p>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button onClick={() => handleDownloadReport(selectedReport)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button variant="outline" onClick={() => handleShareReport(selectedReport)}>
                  <Share className="mr-2 h-4 w-4" />
                  Share Link
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
        </TabsContent>

        <TabsContent value="print">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Printer className="mr-2 h-5 w-5" />
                Print Reports
              </CardTitle>
              <CardDescription>
                Select and print existing reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading reports...</p>
                </div>
              ) : reportsData?.reports && reportsData.reports.length > 0 ? (
                <div className="space-y-4">
                  {reportsData.reports.map((report: any) => (
                    <div key={report.id} className="border rounded-lg p-4 print-card">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{report.title}</h3>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p>Type: {report.type?.replace('_', ' ')}</p>
                            <p>Generated: {new Date(report.createdAt).toLocaleDateString()}</p>
                            {report.dateRange && (
                              <p>Period: {report.dateRange.from} to {report.dateRange.to}</p>
                            )}
                          </div>
                        </div>
                        <Button 
                          onClick={() => handlePrintReport(report)}
                          size="sm"
                          data-testid={`button-print-report-${report.id}`}
                        >
                          <Printer className="mr-2 h-4 w-4" />
                          Print
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Printer className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No reports available to print</p>
                  <p className="text-sm mt-2">Generate reports from the "Generate Report" tab first</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
