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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, FileText, Edit, Plus, Trash2, GripVertical } from "lucide-react";
import { useLocation } from "wouter";

const formSectionSchema = z.object({
  id: z.string().min(1, "Section ID is required"),
  name: z.string().min(1, "Section name is required"),
  order: z.number().int().positive("Order must be positive"),
  fields: z.array(z.string()).min(1, "At least one field is required")
});

const formSchema = z.object({
  id: z.string().min(1, "Form ID is required"),
  name: z.string().min(1, "Form name is required"),
  departmentId: z.string().min(1, "Department is required"),
  enabled: z.boolean(),
  sections: z.array(formSectionSchema).min(1, "At least one section is required")
});

type FormSection = z.infer<typeof formSectionSchema>;
type FormDef = z.infer<typeof formSchema>;

export default function FormsEditor() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [editingForm, setEditingForm] = useState<FormDef | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sections, setSections] = useState<FormSection[]>([]);

  const { data: forms = [], isLoading } = useQuery<FormDef[]>({
    queryKey: ["/api/forms"],
  });

  const { data: departments = [] } = useQuery<any[]>({
    queryKey: ["/api/departments"],
  });

  const form = useForm<FormDef>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      name: "",
      departmentId: "",
      enabled: true,
      sections: []
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormDef) => {
      const res = await apiRequest("POST", "/api/forms", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Success", description: "Form created successfully" });
      setIsDialogOpen(false);
      form.reset();
      setSections([]);
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to create form" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormDef> }) => {
      const res = await apiRequest("PUT", `/api/forms/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Success", description: "Form updated successfully" });
      setIsDialogOpen(false);
      setEditingForm(null);
      form.reset();
      setSections([]);
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to update form" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/forms/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Success", description: "Form deleted successfully" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to delete form" });
    }
  });

  const onSubmit = (data: FormDef) => {
    const formData = { ...data, sections };
    if (editingForm) {
      updateMutation.mutate({ id: editingForm.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (formDef: FormDef) => {
    setEditingForm(formDef);
    form.reset(formDef);
    setSections(formDef.sections || []);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingForm(null);
    form.reset({
      id: "",
      name: "",
      departmentId: "",
      enabled: true,
      sections: []
    });
    setSections([]);
    setIsDialogOpen(true);
  };

  const addSection = () => {
    const newSection: FormSection = {
      id: `section_${Date.now()}`,
      name: "New Section",
      order: sections.length + 1,
      fields: []
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (index: number, updates: Partial<FormSection>) => {
    const updated = [...sections];
    updated[index] = { ...updated[index], ...updates };
    setSections(updated);
  };

  const removeSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index));
  };

  const addFieldToSection = (sectionIndex: number) => {
    const fieldName = prompt("Enter field name:");
    if (fieldName) {
      const updated = [...sections];
      updated[sectionIndex].fields = [...updated[sectionIndex].fields, fieldName];
      setSections(updated);
    }
  };

  const removeFieldFromSection = (sectionIndex: number, fieldIndex: number) => {
    const updated = [...sections];
    updated[sectionIndex].fields = updated[sectionIndex].fields.filter((_, i) => i !== fieldIndex);
    setSections(updated);
  };

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin")} data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="heading-forms">
              <FileText className="h-8 w-8" />
              Forms Management
            </h1>
            <p className="text-muted-foreground mt-1">Configure form definitions and field structures</p>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd} data-testid="button-add-form">
              <Plus className="h-4 w-4 mr-2" />
              Add Form
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingForm ? "Edit Form" : "Add New Form"}</DialogTitle>
              <DialogDescription>
                {editingForm ? "Update form configuration" : "Create a new form definition"}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Form ID *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="patient_form" disabled={!!editingForm} data-testid="input-form-id" />
                        </FormControl>
                        <FormDescription>Unique identifier</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Form Name *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Patient Registration Form" data-testid="input-form-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="departmentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-department">
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {departments.map((dept: any) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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
                          data-testid="checkbox-form-enabled"
                        />
                      </FormControl>
                      <FormLabel className="!mt-0 cursor-pointer">Enabled</FormLabel>
                    </FormItem>
                  )}
                />

                <div className="space-y-4 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Form Sections</h3>
                    <Button type="button" variant="outline" size="sm" onClick={addSection} data-testid="button-add-section">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Section
                    </Button>
                  </div>

                  {sections.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No sections. Add one to get started.</p>
                  ) : (
                    <Accordion type="single" collapsible className="w-full">
                      {sections.map((section, index) => (
                        <AccordionItem key={section.id} value={section.id}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center gap-2">
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{section.name}</span>
                              <Badge variant="outline" className="ml-2">{section.fields.length} fields</Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="space-y-3 px-4">
                            <div className="grid grid-cols-3 gap-2">
                              <Input
                                value={section.id}
                                onChange={(e) => updateSection(index, { id: e.target.value })}
                                placeholder="Section ID"
                                data-testid={`input-section-id-${index}`}
                              />
                              <Input
                                value={section.name}
                                onChange={(e) => updateSection(index, { name: e.target.value })}
                                placeholder="Section Name"
                                data-testid={`input-section-name-${index}`}
                              />
                              <Input
                                type="number"
                                value={section.order}
                                onChange={(e) => updateSection(index, { order: parseInt(e.target.value) })}
                                placeholder="Order"
                                data-testid={`input-section-order-${index}`}
                              />
                            </div>
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-sm font-medium">Fields</p>
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => addFieldToSection(index)}
                                  data-testid={`button-add-field-${index}`}
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  Add Field
                                </Button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {section.fields.map((field, fieldIndex) => (
                                  <Badge key={fieldIndex} variant="secondary" className="gap-1">
                                    {field}
                                    <button
                                      type="button"
                                      onClick={() => removeFieldFromSection(index, fieldIndex)}
                                      className="ml-1 hover:text-destructive"
                                      data-testid={`button-remove-field-${index}-${fieldIndex}`}
                                    >
                                      ×
                                    </button>
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <Button 
                              type="button" 
                              variant="destructive" 
                              size="sm" 
                              onClick={() => removeSection(index)}
                              data-testid={`button-remove-section-${index}`}
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Remove Section
                            </Button>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="submit" 
                    disabled={createMutation.isPending || updateMutation.isPending || sections.length === 0}
                    data-testid="button-save-form"
                  >
                    {editingForm ? "Update" : "Create"} Form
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
          <CardTitle>All Forms</CardTitle>
          <CardDescription>View and manage form definitions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center py-8 text-muted-foreground">Loading forms...</p>
          ) : forms.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No forms found. Create one to get started.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Sections</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forms.map((formDef) => (
                  <TableRow key={formDef.id} data-testid={`row-form-${formDef.id}`}>
                    <TableCell className="font-mono text-xs">{formDef.id}</TableCell>
                    <TableCell className="font-medium">{formDef.name}</TableCell>
                    <TableCell className="text-sm">{formDef.departmentId}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{formDef.sections.length} sections</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={formDef.enabled ? "default" : "secondary"}>
                        {formDef.enabled ? "Enabled" : "Disabled"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(formDef)} data-testid={`button-edit-${formDef.id}`}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${formDef.name}?`)) {
                            deleteMutation.mutate(formDef.id);
                          }
                        }}
                        data-testid={`button-delete-${formDef.id}`}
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
