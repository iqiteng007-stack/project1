import { useQuery } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Printer, ArrowLeft, Eye, FileImage } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { patients } from "@shared/schema";

type Patient = typeof patients.$inferSelect;

export default function PatientDetail() {
  const [, params] = useRoute("/patient/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const patientId = params?.id;

  const { data: patient, isLoading } = useQuery<Patient>({
    queryKey: [`/api/patients/${patientId}`],
    enabled: !!patientId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Loading patient details...</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">Patient not found</div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-700';
      case 'monitor': return 'bg-yellow-100 text-yellow-700';
      case 'critical': return 'bg-red-100 text-red-700';
      case 'discharged': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print-page {
            page-break-after: always;
          }
        }
      `}</style>

      <div className="p-6">
        {/* Action Buttons - Hidden when printing */}
        <div className="no-print flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/patients')}
            data-testid="button-back-to-patients"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Patients
          </Button>
          <Button
            onClick={handlePrint}
            data-testid="button-print-report"
          >
            <Printer className="mr-2 h-4 w-4" />
            Print Report
          </Button>
        </div>

        {/* Patient Report */}
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center border-b pb-4">
            <h1 className="text-2xl font-bold">Dhaka Medical College and Hospital</h1>
            <h2 className="text-xl">Department of Cardiology</h2>
            <p className="text-sm text-muted-foreground mt-2">Patient Medical Report</p>
          </div>

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Registration No</p>
                  <p className="font-medium" data-testid="text-registration-no">{patient.registrationNo}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium" data-testid="text-patient-name">{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Age / Gender</p>
                  <p className="font-medium">{patient.age} / {patient.gender}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Occupation</p>
                  <p className="font-medium">{patient.occupation || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{patient.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Visit Date</p>
                  <p className="font-medium">{patient.visitDate}</p>
                </div>
                {patient.visitDay && (
                  <div>
                    <p className="text-sm text-muted-foreground">Visit Day</p>
                    <p className="font-medium">{patient.visitDay}</p>
                  </div>
                )}
                {patient.referredFrom && (
                  <div>
                    <p className="text-sm text-muted-foreground">Referred From</p>
                    <p className="font-medium">{patient.referredFrom}</p>
                  </div>
                )}
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium">{patient.address || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={getStatusColor(patient.status || 'stable')}>{patient.status || 'N/A'}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clinical Information */}
          <Card>
            <CardHeader>
              <CardTitle>Clinical Examination</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Pulse</p>
                    <p className="font-medium">{patient.pulse || 'N/A'} bpm</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pulse Rhythm</p>
                    <p className="font-medium">{patient.pulseRhythm || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blood Pressure</p>
                    <p className="font-medium">{patient.systolicBP || 'N/A'}/{patient.diastolicBP || 'N/A'} mmHg</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">BMI</p>
                    <p className="font-medium">{patient.bmi || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">SpO2 (with O2)</p>
                    <p className="font-medium">{patient.spo2WithO2 || 'N/A'}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">SpO2 (without O2)</p>
                    <p className="font-medium">{patient.spo2WithoutO2 || 'N/A'}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Anemia</p>
                    <p className="font-medium">{patient.anemia ? 'Present' : 'Absent'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cyanosis</p>
                    <p className="font-medium">{patient.cyanosis ? 'Present' : 'Absent'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Clubbing</p>
                    <p className="font-medium">{patient.clubbing ? 'Present' : 'Absent'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Edema</p>
                    <p className="font-medium">{patient.edema ? 'Present' : 'Absent'}</p>
                  </div>
                </div>
                {patient.lungBaseFindings && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">Lung Base Findings</p>
                    <p>{patient.lungBaseFindings}</p>
                  </div>
                )}
                {patient.precordiumFindings && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">Precordium Findings</p>
                    <p>{patient.precordiumFindings}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chief Complaints */}
          {patient.chiefComplaints && Array.isArray(patient.chiefComplaints) && (patient.chiefComplaints as string[]).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Chief Complaints</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1">
                  {(patient.chiefComplaints as string[]).map((complaint: string, index: number) => (
                    <li key={index}>{complaint}</li>
                  ))}
                </ul>
                {patient.otherComplaints && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">Other Complaints</p>
                    <p>{patient.otherComplaints}</p>
                  </div>
                )}
                {patient.symptomDuration && (
                  <div className="mt-2">
                    <p className="text-sm text-muted-foreground">Symptom Duration</p>
                    <p>{patient.symptomDuration}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Risk Factors */}
          <Card>
            <CardHeader>
              <CardTitle>Risk Factors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${patient.hypertension ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                  <span>Hypertension</span>
                </div>
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${patient.diabetesMellitus ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                  <span>Diabetes Mellitus</span>
                </div>
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${patient.dyslipidemia ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                  <span>Dyslipidemia</span>
                </div>
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${patient.familyHistoryCAD ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                  <span>Family History of CAD</span>
                </div>
                <div className="flex items-center">
                  <span className={`w-3 h-3 rounded-full mr-2 ${patient.physicalInactivity ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                  <span>Physical Inactivity</span>
                </div>
                {patient.smokingStatus && (
                  <div>
                    <p className="text-sm text-muted-foreground">Smoking Status</p>
                    <p className="font-medium capitalize">{patient.smokingStatus}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Diagnosis */}
          {patient.diagnosis && (
            <Card>
              <CardHeader>
                <CardTitle>Diagnosis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium">{patient.diagnosis}</p>
              </CardContent>
            </Card>
          )}

          {/* Laboratory Results */}
          <Card>
            <CardHeader>
              <CardTitle>Laboratory Investigations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Complete Blood Count */}
                <div>
                  <p className="text-sm font-semibold mb-2">Complete Blood Count (CBC)</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Hemoglobin</p>
                      <p className="font-medium">{patient.hemoglobin || 'N/A'} g/dL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Hematocrit</p>
                      <p className="font-medium">{patient.hematocrit || 'N/A'}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">MCV</p>
                      <p className="font-medium">{patient.mcv || 'N/A'} fL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total WBC Count</p>
                      <p className="font-medium">{patient.totalCount || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Platelet Count</p>
                      <p className="font-medium">{patient.plateletCount || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Lipid Profile */}
                <div>
                  <p className="text-sm font-semibold mb-2">Lipid Profile</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Cholesterol</p>
                      <p className="font-medium">{patient.totalCholesterol || 'N/A'} mg/dL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">LDL</p>
                      <p className="font-medium">{patient.ldl || 'N/A'} mg/dL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">HDL</p>
                      <p className="font-medium">{patient.hdl || 'N/A'} mg/dL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Triglycerides</p>
                      <p className="font-medium">{patient.triglycerides || 'N/A'} mg/dL</p>
                    </div>
                  </div>
                </div>

                {/* Electrolytes */}
                <div>
                  <p className="text-sm font-semibold mb-2">Electrolytes</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Sodium</p>
                      <p className="font-medium">{patient.sodium || 'N/A'} mEq/L</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Potassium</p>
                      <p className="font-medium">{patient.potassium || 'N/A'} mEq/L</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Chloride</p>
                      <p className="font-medium">{patient.chloride || 'N/A'} mEq/L</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Bicarbonate</p>
                      <p className="font-medium">{patient.bicarbonate || 'N/A'} mEq/L</p>
                    </div>
                  </div>
                </div>

                {/* Renal & Metabolic */}
                <div>
                  <p className="text-sm font-semibold mb-2">Renal & Metabolic</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Blood Glucose</p>
                      <p className="font-medium">{patient.glucose || 'N/A'} mg/dL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">HbA1c</p>
                      <p className="font-medium">{patient.hba1c || 'N/A'}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Creatinine</p>
                      <p className="font-medium">{patient.creatinine || 'N/A'} mg/dL</p>
                    </div>
                  </div>
                </div>

                {/* Cardiac Biomarkers */}
                <div>
                  <p className="text-sm font-semibold mb-2">Cardiac Biomarkers</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Troponin I</p>
                      <p className="font-medium">{patient.troponinI || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">NT-proBNP</p>
                      <p className="font-medium">{patient.ntProBNP || 'N/A'} pg/mL</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Procalcitonin</p>
                      <p className="font-medium">{patient.procalcitonin || 'N/A'} ng/mL</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Echocardiography */}
          {(patient.ivsd || patient.leftAtrium || patient.lvidd || patient.lvef || patient.valveStatus || patient.shunts || patient.echoOthers) && (
            <Card>
              <CardHeader>
                <CardTitle>Echocardiography</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {patient.ivsd && (
                    <div>
                      <p className="text-sm text-muted-foreground">IVSD</p>
                      <p className="font-medium">{patient.ivsd} mm</p>
                    </div>
                  )}
                  {patient.leftAtrium && (
                    <div>
                      <p className="text-sm text-muted-foreground">Left Atrium</p>
                      <p className="font-medium">{patient.leftAtrium} mm</p>
                    </div>
                  )}
                  {patient.lvidd && (
                    <div>
                      <p className="text-sm text-muted-foreground">LVIDD</p>
                      <p className="font-medium">{patient.lvidd} mm</p>
                    </div>
                  )}
                  {patient.lvef && (
                    <div>
                      <p className="text-sm text-muted-foreground">LVEF</p>
                      <p className="font-medium">{patient.lvef}%</p>
                    </div>
                  )}
                </div>
                {patient.valveStatus && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground font-semibold">Valve Status</p>
                    <p>{patient.valveStatus}</p>
                  </div>
                )}
                {patient.shunts && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground font-semibold">Shunts</p>
                    <p>{patient.shunts}</p>
                  </div>
                )}
                {patient.echoOthers && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground font-semibold">Other Findings</p>
                    <p>{patient.echoOthers}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Other Investigations */}
          {(patient.ecgFindings || patient.chestXray || patient.exerciseToleranceTest) && (
            <Card>
              <CardHeader>
                <CardTitle>Other Investigations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {patient.ecgFindings && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">ECG Findings</p>
                    <p>{patient.ecgFindings}</p>
                  </div>
                )}
                {patient.chestXray && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">Chest X-Ray</p>
                    <p>{patient.chestXray}</p>
                  </div>
                )}
                {patient.exerciseToleranceTest && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold">Exercise Tolerance Test</p>
                    <p className="font-medium capitalize">{patient.exerciseToleranceTest}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Comorbidities */}
          {patient.comorbidities && Array.isArray(patient.comorbidities) && (patient.comorbidities as string[]).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Comorbidities</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-1">
                  {(patient.comorbidities as string[]).map((condition: string, index: number) => (
                    <li key={index}>{condition}</li>
                  ))}
                </ul>
                {patient.otherComorbidities && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">Other Comorbidities</p>
                    <p>{patient.otherComorbidities}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Medical History */}
          {patient.medicalHistory && (
            <Card>
              <CardHeader>
                <CardTitle>Medical History</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{patient.medicalHistory}</p>
              </CardContent>
            </Card>
          )}

          {/* Treatment Plan */}
          {patient.treatmentPlan && (
            <Card>
              <CardHeader>
                <CardTitle>Treatment Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{patient.treatmentPlan}</p>
              </CardContent>
            </Card>
          )}

          {/* Prognosis */}
          {patient.prognosis && (
            <Card>
              <CardHeader>
                <CardTitle>Prognosis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{patient.prognosis}</p>
              </CardContent>
            </Card>
          )}

          {/* Clinical Notes */}
          {patient.clinicalNotes && (
            <Card>
              <CardHeader>
                <CardTitle>Clinical Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{patient.clinicalNotes}</p>
              </CardContent>
            </Card>
          )}

          {/* Images and Documents */}
          {(patient.patientPhoto || (patient.medicalReports && Array.isArray(patient.medicalReports) && (patient.medicalReports as any[]).length > 0)) && (
            <Card className="no-print">
              <CardHeader>
                <CardTitle>Images and Documents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Patient Photo */}
                {patient.patientPhoto && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold mb-2">Patient Photo</p>
                    <div className="flex items-center gap-4">
                      <img 
                        src={patient.patientPhoto} 
                        alt="Patient" 
                        className="w-32 h-32 object-cover rounded-lg border"
                        data-testid="img-patient-photo-detail"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => patient.patientPhoto && window.open(patient.patientPhoto, '_blank', 'noopener,noreferrer')}
                        data-testid="button-view-patient-photo"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Size
                      </Button>
                    </div>
                  </div>
                )}

                {/* Medical Reports */}
                {patient.medicalReports && Array.isArray(patient.medicalReports) && (patient.medicalReports as any[]).length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground font-semibold mb-2">Medical Reports</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {(patient.medicalReports as any[]).map((report: any, index: number) => (
                        <div key={index} className="relative group">
                          <div className="border rounded-lg p-2 hover:bg-secondary/50 transition-colors">
                            {report.fileUrl?.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                              <img 
                                src={report.fileUrl} 
                                alt={report.originalName || `Report ${index + 1}`} 
                                className="w-full h-24 object-cover rounded"
                                data-testid={`img-medical-report-detail-${index}`}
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
                          {report.fileUrl && (
                            <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                type="button"
                                variant="default"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => window.open(report.fileUrl, '_blank', 'noopener,noreferrer')}
                                data-testid={`button-view-report-detail-${index}`}
                                title="View file"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Footer for print */}
          <div className="text-center text-sm text-muted-foreground mt-8 pt-4 border-t">
            <p>Dhaka Medical College and Hospital - Department of Cardiology</p>
            <p>Report generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </>
  );
}
