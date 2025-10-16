import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Save, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const fieldTypes = ["text", "email", "number", "select", "checkbox", "textarea", "date", "tel"] as const;

const fieldSchema = z.object({
  label: z.string().min(1, "Label is required"),
  type: z.enum(fieldTypes),
  required: z.boolean().optional().default(false),
  options: z.array(z.string()).optional(),
});

const formSchema = z.object({
  id: z.string().min(1, "Form ID is required"),
  name: z.string().min(1, "Form name is required"),
  fields: z.array(fieldSchema),
});

type FormField = z.infer<typeof fieldSchema>;
type FormDef = z.infer<typeof formSchema>;

export default function FormsEditor() {
  const { toast } = useToast();
  const [editingForm, setEditingForm] = useState<FormDef | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: forms = [], isLoading } = useQuery<FormDef[]>({
    queryKey: ["/api/forms"],
  });

  const form = useForm<FormDef>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: "",
      name: "",
      fields: []
    }
  });

  const { fields, append: appendField, remove: removeField, update: updateField } = useFieldArray({
    control: form.control,
    name: "fields",
    keyName: "fieldKey"
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormDef) => {
      const res = await apiRequest("POST", "/api/forms", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Success", description: "Form created successfully" });
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create form",
        variant: "destructive" 
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormDef> }) => {
      const res = await apiRequest("PUT", `/api/forms/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms"] });
      toast({ title: "Success", description: "Form updated successfully" });
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to update form",
        variant: "destructive" 
      });
    },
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
      toast({ 
        title: "Error", 
        description: error.message || "Failed to delete form",
        variant: "destructive" 
      });
    },
  });

  const onSubmit = (data: FormDef) => {
    if (editingForm) {
      updateMutation.mutate({ id: editingForm.id, data: { name: data.name, fields: data.fields } });
    } else {
      createMutation.mutate(data);
    }
  };

  const resetForm = () => {
    form.reset({ id: "", name: "", fields: [] });
    setEditingForm(null);
    setIsDialogOpen(false);
  };

  const startEdit = (formDef: FormDef) => {
    setEditingForm(formDef);
    form.reset(formDef);
    setIsDialogOpen(true);
  };

  const startCreate = () => {
    setEditingForm(null);
    form.reset({ id: "", name: "", fields: [] });
    setIsDialogOpen(true);
  };

  const addField = () => {
    appendField({
      label: "",
      type: "text",
      required: false,
      options: []
    });
  };

  const deleteForm = (id: string) => {
    if (confirm("Are you sure you want to delete this form?")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Forms Editor</h1>
          <p className="text-muted-foreground">Manage form schemas dynamically</p>
        </div>
        <Button onClick={startCreate} data-testid="button-create-form">
          <Plus className="h-4 w-4 mr-2" />
          Create Form
        </Button>
      </div>

      <div className="grid gap-4">
        {forms.map((formDef) => (
          <Card key={formDef.id} data-testid={`card-form-${formDef.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{formDef.name}</CardTitle>
                  <CardDescription>ID: {formDef.id}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(formDef)}
                    data-testid={`button-edit-${formDef.id}`}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteForm(formDef.id)}
                    data-testid={`button-delete-${formDef.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {formDef.fields.length} field(s)
              </p>
              <div className="mt-2 space-y-1">
                {formDef.fields.map((field, idx) => (
                  <div key={idx} className="text-sm flex items-center gap-2">
                    <span className="font-medium">{field.label}</span>
                    <span className="text-muted-foreground">({field.type})</span>
                    {field.required && <span className="text-red-500">*</span>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        if (!open) resetForm();
        setIsDialogOpen(open);
      }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingForm ? "Edit Form" : "Create Form"}
            </DialogTitle>
            <DialogDescription>
              {editingForm ? "Update form details and fields" : "Create a new form schema"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="id">Form ID</Label>
                <Input
                  id="id"
                  {...form.register("id")}
                  disabled={!!editingForm}
                  data-testid="input-form-id"
                />
                {form.formState.errors.id && (
                  <p className="text-sm text-red-500">{form.formState.errors.id.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Form Name</Label>
                <Input
                  id="name"
                  {...form.register("name")}
                  data-testid="input-form-name"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label>Fields</Label>
                <Button type="button" variant="outline" size="sm" onClick={addField} data-testid="button-add-field">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Field
                </Button>
              </div>

              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No fields. Add one to get started.
                </p>
              ) : (
                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <Card key={(field as any).fieldKey}>
                      <CardContent className="pt-4">
                        <div className="grid grid-cols-12 gap-3 items-start">
                          <div className="col-span-3">
                            <Label>Label</Label>
                            <Input
                              {...form.register(`fields.${index}.label`)}
                              placeholder="Field Label"
                              data-testid={`input-field-label-${index}`}
                            />
                          </div>
                          <div className="col-span-3">
                            <Label>Type</Label>
                            <Select
                              value={field.type}
                              onValueChange={(value) => {
                                updateField(index, { ...field, type: value as any });
                              }}
                            >
                              <SelectTrigger data-testid={`select-field-type-${index}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {fieldTypes.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-4">
                            <Label>Options (comma-separated)</Label>
                            <Input
                              value={field.options?.join(", ") || ""}
                              onChange={(e) => {
                                const opts = e.target.value ? e.target.value.split(",").map(s => s.trim()) : [];
                                updateField(index, { ...field, options: opts });
                              }}
                              placeholder="Option1, Option2"
                              disabled={field.type !== "select"}
                              data-testid={`input-field-options-${index}`}
                            />
                          </div>
                          <div className="col-span-1 flex items-center justify-center pt-6">
                            <div className="flex items-center gap-1">
                              <Checkbox
                                checked={field.required}
                                onCheckedChange={(checked) => {
                                  updateField(index, { ...field, required: !!checked });
                                }}
                                data-testid={`checkbox-field-required-${index}`}
                              />
                              <Label className="text-xs">Req</Label>
                            </div>
                          </div>
                          <div className="col-span-1 flex items-center justify-center pt-6">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeField(index)}
                              data-testid={`button-remove-field-${index}`}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={resetForm} data-testid="button-cancel">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-form"
              >
                <Save className="h-4 w-4 mr-2" />
                {editingForm ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
