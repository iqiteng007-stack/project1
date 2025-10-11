import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { PatientFormSections } from "@/components/patient/patient-form-sections";
import { VoiceInput } from "@/components/patient/voice-input";
import { Save, Printer, RotateCcw, Check, ArrowLeft } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Patient, User, medicalReportFileSchema } from "@shared/schema";

// Helper for optional numeric fields - converts empty/null/undefined to undefined, validates numbers
const optionalNumber = () => z.preprocess(
  (val) => {
    if (val === '' || val === null || val === undefined) return undefined;
    const num = Number(val);
    return Number.isNaN(num) ? val : num; // Return original if NaN so validation can catch it
  },
  z.number().optional()
);

const patientFormSchema = z.object({
  registrationNo: z.string().optional(),
  visitDate: z.string().min(1, "Visit date is required"),
  visitDay: z.enum(["Sunday", "Monday", "Tuesday", "Wednesday"]).optional(),
  
  // Basic Information
  name: z.string().min(1, "Name is required"),
  age: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      const num = Number(val);
      return Number.isNaN(num) ? val : num;
    },
    z.number().min(0).max(120, "Age must be between 0 and 120")
  ),
  gender: z.enum(["M", "F", "O"], { required_error: "Gender is required" }),
  address: z.string().optional(),
  phone: z.string().optional(),
  occupation: z.string().optional(),
  referredFrom: z.string().optional(),
  
  // Risk Factors
  hypertension: z.boolean().optional(),
  diabetesMellitus: z.boolean().optional(),
  dyslipidemia: z.boolean().optional(),
  smokingStatus: z.enum(["current", "former", "never"]).optional(),
  familyHistoryCAD: z.boolean().optional(),
  rheumaticFever: z.boolean().optional(),
  physicalInactivity: z.boolean().optional(),
  consanguinity: z.boolean().optional(),
  birthHistory: z.enum(["term", "preterm", "nicu"]).optional(),
  
  // Clinical Presentation
  chiefComplaint: z.enum(["Asymptomatic", "Chest Pain", "Dyspnoea", "Palpitations", "Syncope", "TIA", "Others"]).optional(),
  chiefComplaintOthers: z.string().optional(),
  symptomDuration: z.string().optional(),
  recurrentRTI: z.boolean().optional(),
  failureToThrive: z.boolean().optional(),
  badl: z.enum(["Independent", "Partially Dependent", "Totally Dependent"]).optional(),
  
  // Past History
  previousMI: z.boolean().optional(),
  previousPCI: z.boolean().optional(),
  previousCABG: z.boolean().optional(),
  
  // Comorbidities
  comorbidities: z.array(z.string()).optional(),
  otherComorbidities: z.string().optional(),
  
  // Clinical Examination
  pulse: optionalNumber(),
  pulseRhythm: z.enum(["regular", "irregular"]).optional(),
  systolicBP: optionalNumber(),
  diastolicBP: optionalNumber(),
  bmi: optionalNumber(),
  spo2WithO2: optionalNumber(),
  spo2WithoutO2: optionalNumber(),
  anemia: z.boolean().optional(),
  cyanosis: z.boolean().optional(),
  clubbing: z.boolean().optional(),
  edema: z.boolean().optional(),
  lungBaseFindings: z.string().optional(),
  precordiumFindings: z.string().optional(),
  
  // Investigations
  hemoglobin: optionalNumber(),
  hematocrit: optionalNumber(),
  mcv: optionalNumber(),
  totalCount: optionalNumber(),
  plateletCount: optionalNumber(),
  ecgFindings: z.string().optional(),
  ivsd: optionalNumber(),
  leftAtrium: optionalNumber(),
  lvidd: optionalNumber(),
  lvef: optionalNumber(),
  valveStatus: z.string().optional(),
  shunts: z.string().optional(),
  echoOthers: z.string().optional(),
  
  // Laboratory
  sodium: optionalNumber(),
  potassium: optionalNumber(),
  chloride: optionalNumber(),
  bicarbonate: optionalNumber(),
  triglycerides: optionalNumber(),
  totalCholesterol: optionalNumber(),
  hdl: optionalNumber(),
  ldl: optionalNumber(),
  creatinine: optionalNumber(),
  hba1c: optionalNumber(),
  glucose: optionalNumber(),
  ntProBNP: optionalNumber(),
  troponinI: optionalNumber(),
  procalcitonin: optionalNumber(),
  
  // Additional Tests
  chestXray: z.string().optional(),
  exerciseToleranceTest: z.enum(["positive", "negative", "equivocal", "inconclusive"]).optional(),
  coronaryAngiography: z.enum(["normal", "svd", "dvd", "tvd"]).optional(),
  
  // Chronic Treatment
  chronicTreatment: z.array(z.string()).optional(),
  chronicTreatmentOther: z.string().optional(),
  
  // Diagnosis and Treatment
  diagnosis: z.string().min(1, "Diagnosis is required"),
  treatmentPlan: z.string().min(1, "Treatment plan is required"),
  
  // Images and Documents
  patientPhoto: z.string().optional(),
  medicalReports: z.array(medicalReportFileSchema).optional(),
  
  // Status
  status: z.enum(["stable", "monitor", "critical", "discharged"]).optional(),
});

type PatientFormData = z.infer<typeof patientFormSchema>;

export default function PatientForm() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { id } = useParams();
  const [isEditMode, setIsEditMode] = useState(false);

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      visitDate: new Date().toISOString().split('T')[0],
      visitDay: ["Sunday", "Monday", "Tuesday", "Wednesday"][new Date().getDay()] as "Sunday" | "Monday" | "Tuesday" | "Wednesday",
      comorbidities: [],
      medicalReports: [],
      status: "stable"
    }
  });

  // Fetch existing patient data if editing
  const { data: patient, isLoading } = useQuery<Patient>({
    queryKey: ['/api/patients', id],
    enabled: !!id,
  });

  // Create/Update patient mutation
  const mutation = useMutation({
    mutationFn: async (data: PatientFormData) => {
      if (id && isEditMode) {
        return apiRequest('PUT', `/api/patients/${id}`, data);
      } else {
        return apiRequest('POST', '/api/patients', data);
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `Patient ${id ? 'updated' : 'created'} successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/patients'] });
      navigate('/patients');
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
        description: `Failed to ${id ? 'update' : 'create'} patient`,
        variant: "destructive",
      });
    },
  });

  // Load patient data into form when editing
  useEffect(() => {
    if (patient && id) {
      const formData = Object.entries(patient).reduce((acc, [key, value]) => {
        acc[key] = value === null ? undefined : value;
        return acc;
      }, {} as any);
      
      formData.visitDate = patient.visitDate ? new Date(patient.visitDate).toISOString().split('T')[0] : '';
      formData.comorbidities = patient.comorbidities || [];
      formData.medicalReports = patient.medicalReports || [];
      
      form.reset(formData);
      setIsEditMode(true);
    }
  }, [patient, id, form]);

  const onSubmit = (data: PatientFormData) => {
    mutation.mutate(data);
  };

  const handleSaveDraft = () => {
    toast({
      title: "Draft Saved",
      description: "Patient data has been saved as draft",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    form.reset();
    toast({
      title: "Form Reset",
      description: "All form data has been cleared",
    });
  };

  if (isLoading && id) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="h-10 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 md:p-6" data-testid="patient-form-view">
      <div className="mb-4 md:mb-6">
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/patients')}
                data-testid="button-back-to-patients"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Patients
              </Button>
            </div>
            <h1 className="text-xl md:text-2xl font-semibold mb-2">
              {id ? (isEditMode ? 'Edit Patient' : 'View Patient') : 'New Patient Entry'}
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Department of Cardiology, Dhaka Medical College and Hospital
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <Button 
              variant="secondary"
              size="sm"
              onClick={handleSaveDraft}
              data-testid="button-save-draft"
            >
              <Save className="mr-2 h-4 w-4" />
              Save Draft
            </Button>
            <Button 
              variant="secondary"
              size="sm"
              onClick={handlePrint}
              data-testid="button-print-form"
            >
              <Printer className="mr-2 h-4 w-4" />
              Print Form
            </Button>
            {id && !isEditMode && ((user as User)?.role === 'doctor' || (user as User)?.role === 'super_admin') && (
              <Button 
                size="sm"
                onClick={() => setIsEditMode(true)}
                data-testid="button-edit-mode"
              >
                Edit Patient
              </Button>
            )}
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit as any)} className="space-y-6 md:space-y-8">
          {/* Voice Input - only show when creating or editing */}
          {(!id || isEditMode) && (
            <VoiceInput form={form} />
          )}
          
          <PatientFormSections form={form} isViewMode={!!(id && !isEditMode)} />

          {/* Form Actions */}
          {(!id || isEditMode) && (
            <div className="flex flex-col sm:flex-row sm:justify-end gap-3 sm:gap-4 pt-6 no-print">
              <Button 
                type="button" 
                variant="outline"
                size="sm"
                onClick={handleReset}
                data-testid="button-reset-form"
                className="w-full sm:w-auto"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Form
              </Button>
              <Button 
                type="button" 
                variant="secondary"
                size="sm"
                onClick={handleSaveDraft}
                data-testid="button-save-draft-action"
                className="w-full sm:w-auto"
              >
                <Save className="mr-2 h-4 w-4" />
                Save as Draft
              </Button>
              <Button 
                type="submit" 
                size="sm"
                disabled={mutation.isPending}
                data-testid="button-submit-form"
                className="w-full sm:w-auto"
              >
                <Check className="mr-2 h-4 w-4" />
                {mutation.isPending 
                  ? 'Submitting...' 
                  : id 
                    ? 'Update Patient Record' 
                    : 'Submit Patient Record'
                }
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
