import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Building2, Edit, Plus, Trash2 } from "lucide-react";
import { useLocation } from "wouter";

const departmentSchema = z.object({
  id: z.string().min(1, "ID is required"),
  name: z.string().min(1, "Name is required"),
  hospitalName: z.string().min(1, "Hospital name is required"),
  shortName: z.string().min(1, "Short name is required"),
  enabled: z.boolean(),
  logoPath: z.string().optional(),
  bannerPath: z.string().optional(),
  visitDays: z.array(z.string()).min(1, "At least one visit day required"),
  reportTypes: z.array(z.string()).min(1, "At least one report type required")
});

type Department = z.infer<typeof departmentSchema>;

const visitDayOptions = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const reportTypeOptions = ["weekly_summary", "patient_records", "diagnosis_stats", "treatment_outcomes", "financial_summary"];

export default function DepartmentsEditor() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: departments = [], isLoading } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const form = useForm<Department>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      id: "",
      name: "",
      hospitalName: "",
      shortName: "",
      enabled: true,
      logoPath: "",
      bannerPath: "",
      visitDays: [],
      reportTypes: []
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: Department) => {
      const res = await apiRequest("POST", "/api/departments", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to create department" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Department> }) => {
      const res = await apiRequest("PUT", `/api/departments/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department updated successfully" });
      setIsDialogOpen(false);
      setEditingDept(null);
      form.reset();
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update department" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/departments/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/departments"] });
      toast({ title: "Success", description: "Department deleted successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to delete department" });
    }
  });

  const onSubmit = (data: Department) => {
    if (editingDept) {
      updateMutation.mutate({ id: editingDept.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (dept: Department) => {
    setEditingDept(dept);
    form.reset(dept);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingDept(null);
    form.reset({
      id: "",
      name: "",
      hospitalName: "",
      shortName: "",
      enabled: true,
      logoPath: "",
      bannerPath: "",
      visitDays: [],
      reportTypes: []
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-departments">
              <Building2 className="h-8 w-8" />
              Departments Management
            </h1>
            <p className="text-muted-foreground mt-1">Manage departments and organizational structure</p>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd} data-testid="button-add-department">
              <Plus className="h-4 w-4 mr-2" />
              Add Department
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingDept ? "Edit Department" : "Add New Department"}</DialogTitle>
              <DialogDescription>
                {editingDept ? "Update department information" : "Create a new department"}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department ID *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="cardiology" disabled={!!editingDept} data-testid="input-dept-id" />
                      </FormControl>
                      <FormDescription>Unique identifier (lowercase, no spaces)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Department of Cardiology" data-testid="input-dept-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="hospitalName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hospital Name *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Dhaka Medical College and Hospital" data-testid="input-hospital-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shortName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Name *</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="DMCH Cardiology" data-testid="input-short-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="enabled"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <Checkbox 
                          checked={field.value} 
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-enabled"
                        />
                      </FormControl>
                      <FormLabel className="!mt-0 cursor-pointer">Enabled</FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="visitDays"
                  render={() => (
                    <FormItem>
                      <FormLabel>Visit Days *</FormLabel>
                      <div className="grid grid-cols-2 gap-2">
                        {visitDayOptions.map((day) => (
                          <FormField
                            key={day}
                            control={form.control}
                            name="visitDays"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-2 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(day)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || [];
                                      if (checked) {
                                        field.onChange([...current, day]);
                                      } else {
                                        field.onChange(current.filter((d) => d !== day));
                                      }
                                    }}
                                    data-testid={`checkbox-day-${day.toLowerCase()}`}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 cursor-pointer font-normal">{day}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reportTypes"
                  render={() => (
                    <FormItem>
                      <FormLabel>Report Types *</FormLabel>
                      <div className="grid grid-cols-1 gap-2">
                        {reportTypeOptions.map((type) => (
                          <FormField
                            key={type}
                            control={form.control}
                            name="reportTypes"
                            render={({ field }) => (
                              <FormItem className="flex items-center gap-2 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(type)}
                                    onCheckedChange={(checked) => {
                                      const current = field.value || [];
                                      if (checked) {
                                        field.onChange([...current, type]);
                                      } else {
                                        field.onChange(current.filter((t) => t !== type));
                                      }
                                    }}
                                    data-testid={`checkbox-report-${type}`}
                                  />
                                </FormControl>
                                <FormLabel className="!mt-0 cursor-pointer font-normal">{type}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-department">
                    {editingDept ? "Update" : "Create"} Department
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Departments</CardTitle>
          <CardDescription>View and manage all departments</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8 text-muted-foreground">Loading departments...</p>
          ) : departments.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No departments found. Create one to get started.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Hospital</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Visit Days</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept.id} data-testid={`row-department-${dept.id}`}>
                    <TableCell className="font-mono text-xs">{dept.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{dept.name}</p>
                        <p className="text-xs text-muted-foreground">{dept.shortName}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{dept.hospitalName}</TableCell>
                    <TableCell>
                      <Badge variant={dept.enabled ? "default" : "secondary"}>
                        {dept.enabled ? "Enabled" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{dept.visitDays.join(", ")}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(dept)} data-testid={`button-edit-${dept.id}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${dept.name}?`)) {
                            deleteMutation.mutate(dept.id);
                          }
                        }}
                        data-testid={`button-delete-${dept.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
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
