import { UseFormReturn } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Plus, Upload, FileImage, Trash2, Eye } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { VoiceTextButton } from "@/components/ui/voice-text-button";

interface PatientFormSectionsProps {
  form: UseFormReturn<any>;
  isViewMode?: boolean;
}

const comorbidityOptions = ["CKD", "COPD", "CVD", "PVD", "Thyroid disorder", "Liver Disease", "Malignancy", "CTD", "Dementia", "HIV"];
const otherTobaccoOptions = ["Chewing", "Snuff", "Snus", "ENDs"];

export function PatientFormSections({ form, isViewMode = false }: PatientFormSectionsProps) {
  const { toast } = useToast();
  const [customComorbidity, setCustomComorbidity] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingReports, setUploadingReports] = useState(false);

  const watchedChiefComplaint = form.watch("chiefComplaint");
  const watchedComorbidities = form.watch("comorbidities") || [];
  const watchedOtherTobacco = form.watch("otherTobaccoProducts") || [];
  const watchedPatientPhoto = form.watch("patientPhoto");
  const watchedMedicalReports = form.watch("medicalReports") || [];

  const addCustomComorbidity = () => {
    if (customComorbidity.trim()) {
      const currentComorbidities = form.getValues("comorbidities") || [];
      form.setValue("comorbidities", [...currentComorbidities, customComorbidity.trim()]);
      setCustomComorbidity("");
    }
  };

  const removeComorbidity = (comorbidity: string) => {
    const currentComorbidities = form.getValues("comorbidities") || [];
    form.setValue("comorbidities", currentComorbidities.filter((c: string) => c !== comorbidity));
  };

  const toggleComorbidity = (comorbidity: string, checked: boolean) => {
    const currentComorbidities = form.getValues("comorbidities") || [];
    if (checked) {
      form.setValue("comorbidities", [...currentComorbidities, comorbidity]);
    } else {
      form.setValue("comorbidities", currentComorbidities.filter((c: string) => c !== comorbidity));
    }
  };

  const toggleOtherTobacco = (tobacco: string, checked: boolean) => {
    const currentTobacco = form.getValues("otherTobaccoProducts") || [];
    if (checked) {
      form.setValue("otherTobaccoProducts", [...currentTobacco, tobacco]);
    } else {
      form.setValue("otherTobaccoProducts", currentTobacco.filter((t: string) => t !== tobacco));
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|jpg|png|gif)$/)) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (JPEG, PNG, or GIF)",
        variant: "destructive",
      });
      return;
    }

    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      form.setValue("patientPhoto", data.fileUrl);
      toast({
        title: "Photo uploaded",
        description: "Patient photo has been uploaded successfully",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload patient photo",
        variant: "destructive",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleReportsUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploadingReports(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/upload-multiple", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      const currentReports = form.getValues("medicalReports") || [];
      form.setValue("medicalReports", [...currentReports, ...data.files]);
      toast({
        title: "Reports uploaded",
        description: `${data.files.length} file(s) uploaded successfully`,
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload medical reports",
        variant: "destructive",
      });
    } finally {
      setUploadingReports(false);
    }
  };

  const removePhoto = () => {
    form.setValue("patientPhoto", "");
  };

  const removeReport = (index: number) => {
    const currentReports = form.getValues("medicalReports") || [];
    form.setValue("medicalReports", currentReports.filter((_: any, i: number) => i !== index));
  };

  const viewReport = (fileUrl: string) => {
    if (!fileUrl) return;
    window.open(fileUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {/* Basic Patient Information */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Patient Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="registrationNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registration No.</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="DMC-2024-" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-registration-no"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="visitDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-visit-date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="visitDay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Day</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-visit-day">
                        <SelectValue placeholder="Select day" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Sunday">Sunday</SelectItem>
                      <SelectItem value="Monday">Monday</SelectItem>
                      <SelectItem value="Tuesday">Tuesday</SelectItem>
                      <SelectItem value="Wednesday">Wednesday</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Patient full name" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-patient-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age *</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Years" 
                      min="0" 
                      max="120"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      readOnly={isViewMode}
                      data-testid="input-patient-age"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-gender">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="M">Male</SelectItem>
                      <SelectItem value="F">Female</SelectItem>
                      <SelectItem value="O">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Residence</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Complete address" 
                        rows={2} 
                        {...field} 
                        readOnly={isViewMode}
                        data-testid="textarea-address"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile</FormLabel>
                  <FormControl>
                    <Input 
                      type="tel" 
                      placeholder="+880" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-phone"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="occupation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Occupation</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Patient occupation" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-occupation"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="facilities"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Facilities</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Healthcare facilities" 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-facilities"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="referredFrom"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Referred From</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-referred-from">
                        <SelectValue placeholder="Select referral source" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Doctor">Doctor</SelectItem>
                      <SelectItem value="Hospital">Hospital</SelectItem>
                      <SelectItem value="Others">Others</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Risk Factors */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Clinical Background & Risk Factors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="hypertension"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hypertension (HTN)</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="htn-yes" data-testid="radio-htn-yes" />
                          <label htmlFor="htn-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="htn-no" data-testid="radio-htn-no" />
                          <label htmlFor="htn-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="diabetesMellitus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Diabetes Mellitus (DM)</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="dm-yes" data-testid="radio-dm-yes" />
                          <label htmlFor="dm-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="dm-no" data-testid="radio-dm-no" />
                          <label htmlFor="dm-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="dyslipidemia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dyslipidemia (DL)</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="dl-yes" data-testid="radio-dl-yes" />
                          <label htmlFor="dl-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="dl-no" data-testid="radio-dl-no" />
                          <label htmlFor="dl-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="smokingStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Smoking Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                      <FormControl>
                        <SelectTrigger data-testid="select-smoking-status">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="current">Current</SelectItem>
                        <SelectItem value="former">Former</SelectItem>
                        <SelectItem value="never">Never</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="alcoholHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alcohol H/O</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                      <FormControl>
                        <SelectTrigger data-testid="select-alcohol-history">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="non">Non</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="heavy">Heavy</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div>
                <FormLabel>Other Tobacco Products</FormLabel>
                <div className="space-y-2 mt-2">
                  {otherTobaccoOptions.map((tobacco) => (
                    <div key={tobacco} className="flex items-center space-x-2">
                      <Checkbox
                        id={`tobacco-${tobacco}`}
                        checked={watchedOtherTobacco.includes(tobacco)}
                        onCheckedChange={(checked) => toggleOtherTobacco(tobacco, !!checked)}
                        disabled={isViewMode}
                        data-testid={`checkbox-tobacco-${tobacco.toLowerCase()}`}
                      />
                      <label htmlFor={`tobacco-${tobacco}`}>{tobacco}</label>
                    </div>
                  ))}
                </div>
              </div>
              
              <FormField
                control={form.control}
                name="familyHistoryCAD"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Family H/O Premature CAD</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="fam-cad-yes" data-testid="radio-family-cad-yes" />
                          <label htmlFor="fam-cad-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="fam-cad-no" data-testid="radio-family-cad-no" />
                          <label htmlFor="fam-cad-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="rheumaticFever"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>H/O Rheumatic Fever</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="rf-yes" data-testid="radio-rheumatic-fever-yes" />
                          <label htmlFor="rf-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="rf-no" data-testid="radio-rheumatic-fever-no" />
                          <label htmlFor="rf-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="physicalInactivity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Physical Inactivity</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="pi-yes" data-testid="radio-physical-inactivity-yes" />
                          <label htmlFor="pi-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="pi-no" data-testid="radio-physical-inactivity-no" />
                          <label htmlFor="pi-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="consanguinity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consanguinity</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="cons-yes" data-testid="radio-consanguinity-yes" />
                          <label htmlFor="cons-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="cons-no" data-testid="radio-consanguinity-no" />
                          <label htmlFor="cons-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="adversePregnancyOutcome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adverse Pregnancy Outcome</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="apo-yes" data-testid="radio-adverse-pregnancy-yes" />
                          <label htmlFor="apo-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="apo-no" data-testid="radio-adverse-pregnancy-no" />
                          <label htmlFor="apo-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="birthHistory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Birth History</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                      <FormControl>
                        <SelectTrigger data-testid="select-birth-history">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="term">Term</SelectItem>
                        <SelectItem value="preterm">Preterm</SelectItem>
                        <SelectItem value="nicu">NICU admission</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clinical Presentation */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Clinical Presentation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="chiefComplaint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chief Complaint</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                      <FormControl>
                        <SelectTrigger data-testid="select-chief-complaint">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Asymptomatic">Asymptomatic</SelectItem>
                        <SelectItem value="Chest Pain">Chest Pain</SelectItem>
                        <SelectItem value="Dyspnoea">Dyspnoea</SelectItem>
                        <SelectItem value="Palpitations">Palpitations</SelectItem>
                        <SelectItem value="Syncope">Syncope</SelectItem>
                        <SelectItem value="TIA">TIA</SelectItem>
                        <SelectItem value="Others">Others</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {watchedChiefComplaint === "Others" && (
                <FormField
                  control={form.control}
                  name="chiefComplaintOthers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specify Other Complaint</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter complaint" 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="input-chief-complaint-others"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="symptomDuration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration of Symptoms</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 2 weeks, 3 months" 
                        {...field} 
                        readOnly={isViewMode}
                        data-testid="input-symptom-duration"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="recurrentRTI"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recurrent RTI</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="rti-yes" data-testid="radio-rti-yes" />
                          <label htmlFor="rti-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="rti-no" data-testid="radio-rti-no" />
                          <label htmlFor="rti-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="failureToThrive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Failure To Thrive</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value?.toString()}
                        onValueChange={(value) => field.onChange(value === "true")}
                        className="flex space-x-4"
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="ftt-yes" data-testid="radio-ftt-yes" />
                          <label htmlFor="ftt-yes">Yes</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="ftt-no" data-testid="radio-ftt-no" />
                          <label htmlFor="ftt-no">No</label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="badl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BADL</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                      <FormControl>
                        <SelectTrigger data-testid="select-badl">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Independent">Independent</SelectItem>
                        <SelectItem value="Partially Dependent">Partially Dependent</SelectItem>
                        <SelectItem value="Totally Dependent">Totally Dependent</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Past History and Comorbidities */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Past History & Associated Comorbidities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <FormLabel>Past H/O CAD</FormLabel>
              <div className="space-y-2 mt-2">
                <FormField
                  control={form.control}
                  name="previousMI"
                  render={({ field }) => (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="previous-mi"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isViewMode}
                        data-testid="checkbox-previous-mi"
                      />
                      <label htmlFor="previous-mi">Previous MI</label>
                    </div>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="previousPCI"
                  render={({ field }) => (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="previous-pci"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isViewMode}
                        data-testid="checkbox-previous-pci"
                      />
                      <label htmlFor="previous-pci">PCI</label>
                    </div>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="previousCABG"
                  render={({ field }) => (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="previous-cabg"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isViewMode}
                        data-testid="checkbox-previous-cabg"
                      />
                      <label htmlFor="previous-cabg">CABG</label>
                    </div>
                  )}
                />
              </div>

              <div className="mt-6">
                <FormLabel>Past H/O Hospital Admission</FormLabel>
                <div className="space-y-3 mt-2">
                  <FormField
                    control={form.control}
                    name="pastHospitalAdmission"
                    render={({ field }) => (
                      <RadioGroup
                        value={field.value === true ? "yes" : field.value === false ? "no" : ""}
                        onValueChange={(value) => field.onChange(value === "yes")}
                        disabled={isViewMode}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem 
                              value="yes" 
                              id="hospital-admission-yes"
                              data-testid="radio-hospital-admission-yes"
                            />
                            <label htmlFor="hospital-admission-yes">Yes</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem 
                              value="no" 
                              id="hospital-admission-no"
                              data-testid="radio-hospital-admission-no"
                            />
                            <label htmlFor="hospital-admission-no">No</label>
                          </div>
                        </div>
                      </RadioGroup>
                    )}
                  />
                  
                  {form.watch("pastHospitalAdmission") === true && (
                    <FormField
                      control={form.control}
                      name="pastHospitalAdmissionDetails"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Specify details..."
                              disabled={isViewMode}
                              data-testid="input-hospital-admission-details"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </div>
            </div>
            
            <div>
              <FormLabel>Associated Comorbidities</FormLabel>
              <div className="space-y-2 mt-2">
                {comorbidityOptions.map((comorbidity) => (
                  <div key={comorbidity} className="flex items-center space-x-2">
                    <Checkbox
                      id={`comorbidity-${comorbidity}`}
                      checked={watchedComorbidities.includes(comorbidity)}
                      onCheckedChange={(checked) => toggleComorbidity(comorbidity, !!checked)}
                      disabled={isViewMode}
                      data-testid={`checkbox-comorbidity-${comorbidity.toLowerCase().replace(' ', '-')}`}
                    />
                    <label htmlFor={`comorbidity-${comorbidity}`}>{comorbidity}</label>
                  </div>
                ))}
                
                {!isViewMode && (
                  <div className="flex items-center space-x-2">
                    <Checkbox disabled />
                    <span>Others:</span>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Specify condition"
                        value={customComorbidity}
                        onChange={(e) => setCustomComorbidity(e.target.value)}
                        className="flex-1"
                        data-testid="input-custom-comorbidity"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addCustomComorbidity}
                        data-testid="button-add-comorbidity"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Display custom comorbidities */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {watchedComorbidities
                    .filter((comorbidity: string) => !comorbidityOptions.includes(comorbidity))
                    .map((comorbidity: string) => (
                      <Badge key={comorbidity} variant="secondary" className="flex items-center gap-1">
                        {comorbidity}
                        {!isViewMode && (
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeComorbidity(comorbidity)}
                          />
                        )}
                      </Badge>
                    ))}
                </div>
              </div>
              
              <div className="mt-3">
                <FormField
                  control={form.control}
                  name="otherComorbidities"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Conditions</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Other conditions..." 
                          rows={2} 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="textarea-other-comorbidities"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clinical Examination */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Clinical Examination Findings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="pulse"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pulse (BPM)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Rate" 
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                      readOnly={isViewMode}
                      data-testid="input-pulse"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="pulseRhythm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pulse Rhythm</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-pulse-rhythm">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="regular">Regular</SelectItem>
                      <SelectItem value="irregular">Irregular</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <FormLabel>Blood Pressure (mmHg)</FormLabel>
              <div className="flex space-x-2 mt-2">
                <FormField
                  control={form.control}
                  name="systolicBP"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Systolic" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-systolic-bp"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <span className="flex items-center">/</span>
                <FormField
                  control={form.control}
                  name="diastolicBP"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Diastolic" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-diastolic-bp"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="weight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weight (kg)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder="e.g., 70" 
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        const weight = value === "" ? undefined : parseFloat(value);
                        field.onChange(weight);
                        
                        const height = form.getValues("height");
                        if (weight !== undefined && !isNaN(weight) && height !== undefined && !isNaN(height) && height > 0) {
                          const bmi = weight / (height * height);
                          form.setValue("bmi", parseFloat(bmi.toFixed(2)));
                        } else {
                          form.setValue("bmi", undefined);
                        }
                      }}
                      readOnly={isViewMode}
                      data-testid="input-weight"
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground">
                    Enter weight in kilograms (e.g., 70)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="height"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Height (m)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder="e.g., 1.75" 
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        const height = value === "" ? undefined : parseFloat(value);
                        field.onChange(height);
                        
                        const weight = form.getValues("weight");
                        if (weight !== undefined && !isNaN(weight) && height !== undefined && !isNaN(height) && height > 0) {
                          const bmi = weight / (height * height);
                          form.setValue("bmi", parseFloat(bmi.toFixed(2)));
                        } else {
                          form.setValue("bmi", undefined);
                        }
                      }}
                      readOnly={isViewMode}
                      data-testid="input-height"
                    />
                  </FormControl>
                  <FormDescription className="text-xs text-muted-foreground">
                    Enter height in meters (e.g., 1.75 for 175cm)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="bmi"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>BMI (Kg/m²)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.1" 
                      placeholder="Auto-calculated" 
                      {...field}
                      value={field.value || ""}
                      readOnly
                      className="bg-muted"
                      data-testid="input-bmi"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <FormLabel>SPO2 (%)</FormLabel>
              <div className="flex space-x-2 mt-2">
                <FormField
                  control={form.control}
                  name="spo2WithO2"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="With O2" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-spo2-with-o2"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="spo2WithoutO2"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Without O2" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-spo2-without-o2"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            
            <div className="lg:col-span-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {["anemia", "cyanosis", "clubbing", "edema"].map((condition) => (
                  <FormField
                    key={condition}
                    control={form.control}
                    name={condition}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="capitalize">{condition}</FormLabel>
                        <Select 
                          onValueChange={(value) => field.onChange(value === "present")} 
                          value={field.value === true ? "present" : field.value === false ? "absent" : ""}
                          disabled={isViewMode}
                        >
                          <FormControl>
                            <SelectTrigger data-testid={`select-${condition}`}>
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="present">Present</SelectItem>
                            <SelectItem value="absent">Absent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>
            
            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lungBaseFindings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lung Base</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Examination findings" 
                          rows={2} 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="textarea-lung-base"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="precordiumFindings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Precordium</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Cardiac examination findings" 
                          rows={2} 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="textarea-precordium"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Investigations */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Investigations</CardTitle>
        </CardHeader>
        <CardContent>
          {/* CBC */}
          <div className="mb-6">
            <h4 className="font-medium mb-3">Complete Blood Count (CBC)</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-3">
              <FormField
                control={form.control}
                name="hemoglobin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hb% (g/dL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="g/dL" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-hemoglobin"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="hematocrit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hct (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-hematocrit"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="mcv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MCV (fL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="fL" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-mcv"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="mch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MCH (pg)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="pg" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-mch"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="mchc"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MCHC (g/dL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="g/dL" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-mchc"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
              <FormField
                control={form.control}
                name="totalCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TC (/μL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="/μL" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-total-count"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="neutrophils"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>N (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-neutrophils"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="lymphocytes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>L (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-lymphocytes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="monocytes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>M (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-monocytes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="eosinophils"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-eosinophils"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="basophils"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>B (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="%" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-basophils"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="plateletCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PLT (/μL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="/μL" 
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-platelet-count"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="mpv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MPV (fL)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1" 
                        placeholder="fL" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                        readOnly={isViewMode}
                        data-testid="input-mpv"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* ECG and ECHO */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <FormField
              control={form.control}
              name="ecgFindings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ECG</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="ECG findings" 
                      rows={3} 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="textarea-ecg-findings"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div>
              <FormLabel>ECHO</FormLabel>
              <div className="space-y-2 mt-2">
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={form.control}
                    name="ivsd"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="IVSd (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-ivsd"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="lvpwd"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="LVPWd (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-lvpwd"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <FormField
                    control={form.control}
                    name="lvidd"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="LVIDd (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-lvidd"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="lvids"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="LVIDs (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-lvids"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="lvef"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="LVEF (%)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-lvef"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <FormField
                    control={form.control}
                    name="leftAtrium"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="LA (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-left-atrium"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="aorta"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="Ao (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-aorta"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="acs"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="ACS (mm)" 
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid="input-acs"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="wallMotion"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input 
                          placeholder="Wall Motion" 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="input-wall-motion"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="valveStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input 
                          placeholder="Valve Status" 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="input-valve-status"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="shunts"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input 
                          placeholder="Shunts" 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="input-shunts"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Laboratory Values */}
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-3">Serum Electrolytes</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: "sodium", label: "Na+ (mEq/L)", testId: "input-sodium" },
                  { name: "potassium", label: "K+ (mEq/L)", testId: "input-potassium" },
                  { name: "chloride", label: "Cl- (mEq/L)", testId: "input-chloride" },
                  { name: "bicarbonate", label: "HCO3- (mEq/L)", testId: "input-bicarbonate" }
                ].map((field) => (
                  <FormField
                    key={field.name}
                    control={form.control}
                    name={field.name}
                    render={({ field: formField }) => (
                      <FormItem>
                        <FormLabel>{field.label}</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.1"
                            {...formField}
                            onChange={(e) => formField.onChange(parseFloat(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid={field.testId}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Serum Lipid Profile</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: "triglycerides", label: "TG (mg/dL)", testId: "input-triglycerides" },
                  { name: "totalCholesterol", label: "TC (mg/dL)", testId: "input-total-cholesterol" },
                  { name: "hdl", label: "HDL (mg/dL)", testId: "input-hdl" },
                  { name: "ldl", label: "LDL (mg/dL)", testId: "input-ldl" }
                ].map((field) => (
                  <FormField
                    key={field.name}
                    control={form.control}
                    name={field.name}
                    render={({ field: formField }) => (
                      <FormItem>
                        <FormLabel>{field.label}</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            {...formField}
                            onChange={(e) => formField.onChange(parseInt(e.target.value) || undefined)}
                            readOnly={isViewMode}
                            data-testid={field.testId}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Other Laboratory Tests</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="creatinine"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. Creatinine (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-creatinine"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="hba1c"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HbA1c (%)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-hba1c"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="glucose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>RBS/FBS (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-glucose"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Cardiac Markers & Additional Tests</h4>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <FormField
                  control={form.control}
                  name="ntProBNP"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NT Pro BNP (pg/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-nt-pro-bnp"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="troponinI"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Trop I (ng/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-troponin-i"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="procalcitonin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Procalcitonin (ng/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-procalcitonin"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="bloodUrea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Blood Urea (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-blood-urea"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="serumUricAcid"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. Uric Acid (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-serum-uric-acid"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Thyroid Function Tests</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="ft3"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>FT3 (pg/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-ft3"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="ft4"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>FT4 (ng/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.01" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-ft4"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="tsh"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>TSH (μIU/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.001" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-tsh"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Iron Studies</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FormField
                  control={form.control}
                  name="serumIron"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. Fe (μg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-serum-iron"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="serumFerritin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. Ferritin (ng/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-serum-ferritin"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="tibc"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>TIBC (μg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-tibc"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="tsat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>TSAT (%)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-tsat"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Bone/Mineral Tests</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="serumCalcium"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. Ca+2 (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-serum-calcium"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="serumPhosphate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>S. PO4-2 (mg/dL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-serum-phosphate"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="iPTH"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>iPTH (pg/mL)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          step="0.1" 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                          readOnly={isViewMode}
                          data-testid="input-ipth"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Additional Tests</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <FormField
                  control={form.control}
                  name="chestXray"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CxR (Chest X-Ray)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="X-ray findings" 
                          rows={2} 
                          {...field} 
                          readOnly={isViewMode}
                          data-testid="textarea-chest-xray"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="space-y-2">
                  <FormLabel>CIMT (Carotid Intima-Media Thickness)</FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="cimtRight"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01" 
                              placeholder="R (mm)"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              readOnly={isViewMode}
                              data-testid="input-cimt-right"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="cimtLeft"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01" 
                              placeholder="L (mm)"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              readOnly={isViewMode}
                              data-testid="input-cimt-left"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="exerciseToleranceTest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ETT (Exercise Tolerance Test)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                        <FormControl>
                          <SelectTrigger data-testid="select-exercise-tolerance-test">
                            <SelectValue placeholder="Select Result" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="positive">Positive</SelectItem>
                          <SelectItem value="negative">Negative</SelectItem>
                          <SelectItem value="equivocal">Equivocal</SelectItem>
                          <SelectItem value="inconclusive">Inconclusive</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="coronaryAngiography"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CAG (Coronary Angiography) - If Done</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-coronary-angiography">
                        <SelectValue placeholder="Select Result" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="svd">Single Vessel Disease (SVD)</SelectItem>
                      <SelectItem value="dvd">Double Vessel Disease (DVD)</SelectItem>
                      <SelectItem value="tvd">Triple Vessel Disease (TVD)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Chronic Treatment */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Chronic Treatment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <FormLabel className="text-base">Medications</FormLabel>
              <div className="mt-4 space-y-3">
                {[
                  "Anti Hypertensive Medications",
                  "Anticoagulant",
                  "Antiplatelet",
                  "Immunosuppressive Agents",
                  "Anti Diabetic Medications",
                  "Renal Replacement Therapy",
                  "Antibiotic Medications"
                ].map((medication) => (
                  <div key={medication} className="flex items-center space-x-2">
                    <Checkbox
                      id={`chronic-treatment-${medication.toLowerCase().replace(/\s+/g, '-')}`}
                      checked={(form.watch("chronicTreatment") || []).includes(medication)}
                      onCheckedChange={(checked) => {
                        const currentTreatments = form.getValues("chronicTreatment") || [];
                        if (checked) {
                          form.setValue("chronicTreatment", [...currentTreatments, medication]);
                        } else {
                          form.setValue("chronicTreatment", currentTreatments.filter((t: string) => t !== medication));
                        }
                      }}
                      disabled={isViewMode}
                      data-testid={`checkbox-chronic-treatment-${medication.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <label
                      htmlFor={`chronic-treatment-${medication.toLowerCase().replace(/\s+/g, '-')}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {medication}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <FormField
              control={form.control}
              name="chronicTreatmentOther"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Others: Specify</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Specify other chronic treatment medications..." 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="input-chronic-treatment-other"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Diagnosis and Treatment Plan */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Diagnosis & Treatment Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="diagnosis"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Diagnosis / Clinical Impression *</FormLabel>
                    {!isViewMode && (
                      <VoiceTextButton
                        onTranscript={(text) => {
                          const currentValue = field.value || "";
                          const newValue = currentValue 
                            ? `${currentValue} ${text}` 
                            : text;
                          field.onChange(newValue);
                        }}
                      />
                    )}
                  </div>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter complete diagnosis and clinical impression..." 
                      rows={6} 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="textarea-diagnosis"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="treatmentPlan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Treatment Plan *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter detailed treatment plan including medications, procedures, follow-up schedule..." 
                      rows={8} 
                      {...field} 
                      readOnly={isViewMode}
                      data-testid="textarea-treatment-plan"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter additional notes or comments..." 
                      rows={4} 
                      {...field} 
                      value={field.value || ""}
                      readOnly={isViewMode}
                      data-testid="textarea-note"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isViewMode}>
                    <FormControl>
                      <SelectTrigger data-testid="select-patient-status">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="stable">Stable</SelectItem>
                      <SelectItem value="monitor">Monitor</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="discharged">Discharged</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Images and Documents Upload */}
      <Card className="medical-form-section">
        <CardHeader>
          <CardTitle className="text-primary">Images & Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Patient Photo Upload */}
            <div>
              <FormLabel>Patient Photo</FormLabel>
              <div className="mt-2">
                {watchedPatientPhoto ? (
                  <div className="relative inline-block">
                    <img 
                      src={watchedPatientPhoto} 
                      alt="Patient" 
                      className="w-32 h-32 object-cover rounded-lg border"
                      data-testid="img-patient-photo"
                    />
                    {!isViewMode && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2"
                        onClick={removePhoto}
                        data-testid="button-remove-photo"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ) : !isViewMode ? (
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      disabled={uploadingPhoto}
                      className="max-w-md"
                      data-testid="input-patient-photo"
                    />
                    {uploadingPhoto && <span className="text-sm text-muted-foreground">Uploading...</span>}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No photo uploaded</p>
                )}
              </div>
            </div>

            {/* Medical Reports Upload */}
            <div>
              <FormLabel>Medical Reports / Documents</FormLabel>
              <div className="mt-2 space-y-4">
                {!isViewMode && (
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*,.pdf,.doc,.docx"
                      multiple
                      onChange={handleReportsUpload}
                      disabled={uploadingReports}
                      className="max-w-md"
                      data-testid="input-medical-reports"
                    />
                    {uploadingReports && <span className="text-sm text-muted-foreground">Uploading...</span>}
                  </div>
                )}
                
                {watchedMedicalReports.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {watchedMedicalReports.map((report: any, index: number) => (
                      <div key={index} className="relative group">
                        <div className="border rounded-lg p-2 hover:bg-secondary/50 transition-colors">
                          {report.fileUrl?.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                            <img 
                              src={report.fileUrl} 
                              alt={report.originalName || `Report ${index + 1}`} 
                              className="w-full h-24 object-cover rounded"
                              data-testid={`img-medical-report-${index}`}
                            />
                          ) : (
                            <div className="w-full h-24 flex items-center justify-center bg-secondary rounded">
                              <FileImage className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                          <p className="text-xs text-center mt-1 truncate" title={report.originalName}>
                            {report.originalName || `Document ${index + 1}`}
                          </p>
                        </div>
                        <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            type="button"
                            variant="default"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => viewReport(report.fileUrl)}
                            data-testid={`button-view-report-${index}`}
                            title="View file"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          {!isViewMode && (
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => removeReport(index)}
                              data-testid={`button-remove-report-${index}`}
                              title="Remove file"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No documents uploaded</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
