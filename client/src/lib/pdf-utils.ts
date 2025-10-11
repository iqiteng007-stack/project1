// PDF generation utilities for medical reports
// Note: This is a simplified implementation. In a production environment,
// you would use libraries like jsPDF, Puppeteer, or a dedicated PDF service.

export interface ReportContent {
  title: string;
  date: string;
  content: string;
  patientInfo?: {
    name?: string;
    id?: string;
    age?: number;
    gender?: string;
  };
  hospitalInfo?: {
    name?: string;
    department?: string;
    address?: string;
  };
}

export async function generatePDF(content: ReportContent, filename: string): Promise<void> {
  try {
    // Create a printable HTML document
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Failed to open print window');
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${content.title}</title>
          <meta charset="UTF-8">
          <style>
            @page {
              margin: 1in;
              size: A4;
            }
            
            body {
              font-family: 'Arial', sans-serif;
              line-height: 1.6;
              color: #333;
              margin: 0;
              padding: 20px;
            }
            
            .header {
              text-align: center;
              border-bottom: 2px solid #2563eb;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            
            .hospital-logo {
              width: 80px;
              height: 80px;
              background: #2563eb;
              border-radius: 50%;
              margin: 0 auto 10px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 24px;
              font-weight: bold;
            }
            
            .hospital-name {
              font-size: 24px;
              font-weight: bold;
              color: #2563eb;
              margin: 10px 0 5px;
            }
            
            .department {
              font-size: 16px;
              color: #666;
              margin-bottom: 5px;
            }
            
            .report-title {
              font-size: 20px;
              font-weight: bold;
              margin: 20px 0 10px;
              color: #2563eb;
            }
            
            .report-date {
              font-size: 14px;
              color: #666;
              margin-bottom: 20px;
            }
            
            .patient-info {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            
            .patient-info h3 {
              margin: 0 0 15px;
              color: #2563eb;
              font-size: 16px;
            }
            
            .patient-details {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
              gap: 10px;
            }
            
            .detail-item {
              display: flex;
              justify-content: space-between;
              padding: 5px 0;
              border-bottom: 1px dotted #ccc;
            }
            
            .detail-label {
              font-weight: bold;
              color: #555;
            }
            
            .content {
              margin: 30px 0;
              text-align: justify;
            }
            
            .footer {
              margin-top: 50px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            
            .signature-section {
              margin: 40px 0;
              display: flex;
              justify-content: space-between;
            }
            
            .signature {
              text-align: center;
              width: 200px;
            }
            
            .signature-line {
              border-bottom: 1px solid #333;
              margin-bottom: 5px;
              height: 50px;
            }
            
            @media print {
              body { margin: 0; padding: 20px; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="hospital-logo">♥</div>
            <div class="hospital-name">
              ${content.hospitalInfo?.name || 'Dhaka Medical College and Hospital'}
            </div>
            <div class="department">
              ${content.hospitalInfo?.department || 'Department of Cardiology'}
            </div>
            ${content.hospitalInfo?.address ? `<div class="department">${content.hospitalInfo.address}</div>` : ''}
          </div>
          
          <div class="report-title">${content.title}</div>
          <div class="report-date">Generated on: ${content.date}</div>
          
          ${content.patientInfo ? `
            <div class="patient-info">
              <h3>Patient Information</h3>
              <div class="patient-details">
                ${content.patientInfo.name ? `
                  <div class="detail-item">
                    <span class="detail-label">Name:</span>
                    <span>${content.patientInfo.name}</span>
                  </div>
                ` : ''}
                ${content.patientInfo.id ? `
                  <div class="detail-item">
                    <span class="detail-label">Patient ID:</span>
                    <span>${content.patientInfo.id}</span>
                  </div>
                ` : ''}
                ${content.patientInfo.age ? `
                  <div class="detail-item">
                    <span class="detail-label">Age:</span>
                    <span>${content.patientInfo.age} years</span>
                  </div>
                ` : ''}
                ${content.patientInfo.gender ? `
                  <div class="detail-item">
                    <span class="detail-label">Gender:</span>
                    <span>${content.patientInfo.gender}</span>
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}
          
          <div class="content">
            ${content.content.replace(/\n/g, '<br>')}
          </div>
          
          <div class="signature-section">
            <div class="signature">
              <div class="signature-line"></div>
              <div>Generated By</div>
              <div>${new Date().toLocaleDateString()}</div>
            </div>
            
            <div class="signature">
              <div class="signature-line"></div>
              <div>Verified By</div>
              <div>Date: ___________</div>
            </div>
          </div>
          
          <div class="footer">
            <p>This is a computer-generated report from the DMCH Cardiology Patient Management System.</p>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Wait for the content to load, then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        
        // Close the window after printing
        setTimeout(() => {
          printWindow.close();
        }, 1000);
      }, 500);
    };

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF report');
  }
}

// Generate patient record PDF
export async function generatePatientRecordPDF(patient: any): Promise<void> {
  const content: ReportContent = {
    title: "Patient Medical Record",
    date: new Date().toLocaleDateString(),
    patientInfo: {
      name: patient.name,
      id: patient.registrationNo,
      age: patient.age,
      gender: patient.gender
    },
    hospitalInfo: {
      name: "Dhaka Medical College and Hospital",
      department: "Department of Cardiology",
      address: "Dhaka, Bangladesh"
    },
    content: `
PATIENT MEDICAL RECORD

BASIC INFORMATION:
Name: ${patient.name || 'N/A'}
Age: ${patient.age || 'N/A'} years
Gender: ${patient.gender || 'N/A'}
Registration No: ${patient.registrationNo || 'N/A'}
Address: ${patient.address || 'N/A'}
Phone: ${patient.phone || 'N/A'}
Occupation: ${patient.occupation || 'N/A'}
Referred From: ${patient.referredFrom || 'N/A'}

VISIT INFORMATION:
Visit Date: ${patient.visitDate ? new Date(patient.visitDate).toLocaleDateString() : 'N/A'}
Visit Day: ${patient.visitDay || 'N/A'}

RISK FACTORS:
Hypertension: ${patient.hypertension ? 'Yes' : 'No'}
Diabetes Mellitus: ${patient.diabetesMellitus ? 'Yes' : 'No'}
Dyslipidemia: ${patient.dyslipidemia ? 'Yes' : 'No'}
Smoking Status: ${patient.smokingStatus || 'N/A'}
Family History of CAD: ${patient.familyHistoryCAD ? 'Yes' : 'No'}
Rheumatic Fever: ${patient.rheumaticFever ? 'Yes' : 'No'}
Physical Inactivity: ${patient.physicalInactivity ? 'Yes' : 'No'}

CLINICAL PRESENTATION:
Chief Complaint: ${patient.chiefComplaint || 'N/A'}${patient.chiefComplaint === 'Others' && patient.chiefComplaintOthers ? ` (${patient.chiefComplaintOthers})` : ''}
Symptom Duration: ${patient.symptomDuration || 'N/A'}
Recurrent RTI: ${patient.recurrentRTI ? 'Yes' : 'No'}
Failure to Thrive: ${patient.failureToThrive ? 'Yes' : 'No'}
BADL: ${patient.badl || 'N/A'}

CLINICAL EXAMINATION:
Pulse: ${patient.pulse || 'N/A'} BPM (${patient.pulseRhythm || 'N/A'})
Blood Pressure: ${patient.systolicBP || 'N/A'}/${patient.diastolicBP || 'N/A'} mmHg
BMI: ${patient.bmi || 'N/A'} kg/m²
SpO2: With O2: ${patient.spo2WithO2 || 'N/A'}%, Without O2: ${patient.spo2WithoutO2 || 'N/A'}%

Physical Findings:
- Anemia: ${patient.anemia ? 'Present' : 'Absent'}
- Cyanosis: ${patient.cyanosis ? 'Present' : 'Absent'}
- Clubbing: ${patient.clubbing ? 'Present' : 'Absent'}
- Edema: ${patient.edema ? 'Present' : 'Absent'}

Lung Base Findings: ${patient.lungBaseFindings || 'N/A'}
Precordium Findings: ${patient.precordiumFindings || 'N/A'}

INVESTIGATIONS:
ECG: ${patient.ecgFindings || 'N/A'}

ECHO:
IVSd: ${patient.ivsd || 'N/A'} mm
LA: ${patient.leftAtrium || 'N/A'} mm
LVIDd: ${patient.lvidd || 'N/A'} mm
LVEF: ${patient.lvef || 'N/A'}%
Valve Status: ${patient.valveStatus || 'N/A'}
Shunts: ${patient.shunts || 'N/A'}

LABORATORY RESULTS:
CBC: Hb: ${patient.hemoglobin || 'N/A'} g/dL, Hct: ${patient.hematocrit || 'N/A'}%, MCV: ${patient.mcv || 'N/A'} fL
Electrolytes: Na+: ${patient.sodium || 'N/A'}, K+: ${patient.potassium || 'N/A'}, Cl-: ${patient.chloride || 'N/A'}
Lipids: TG: ${patient.triglycerides || 'N/A'}, TC: ${patient.totalCholesterol || 'N/A'}, HDL: ${patient.hdl || 'N/A'}, LDL: ${patient.ldl || 'N/A'}
Other: Creatinine: ${patient.creatinine || 'N/A'} mg/dL, HbA1c: ${patient.hba1c || 'N/A'}%

DIAGNOSIS:
${patient.diagnosis || 'N/A'}

TREATMENT PLAN:
${patient.treatmentPlan || 'N/A'}

PATIENT STATUS: ${patient.status || 'N/A'}
`
  };

  await generatePDF(content, `patient-record-${patient.registrationNo || 'unknown'}.pdf`);
}

// Generate clinic summary report
export async function generateClinicSummaryPDF(data: any): Promise<void> {
  const content: ReportContent = {
    title: "Weekly Clinic Summary Report",
    date: new Date().toLocaleDateString(),
    hospitalInfo: {
      name: "Dhaka Medical College and Hospital",
      department: "Department of Cardiology"
    },
    content: `
WEEKLY CLINIC SUMMARY REPORT

OVERVIEW:
This report provides a comprehensive summary of the cardiology clinic activities for the specified period.

PATIENT STATISTICS:
Total Patients Seen: ${data.totalPatients || 0}
New Patients: ${data.newPatients || 0}
Follow-up Patients: ${data.followupPatients || 0}
Critical Cases: ${data.criticalCases || 0}

DIAGNOSIS BREAKDOWN:
- Hypertension: ${data.hypertensionCases || 0} cases
- Coronary Artery Disease: ${data.cadCases || 0} cases
- Heart Failure: ${data.heartFailureCases || 0} cases
- Valvular Disease: ${data.valvularCases || 0} cases
- Congenital Heart Disease: ${data.congenitalCases || 0} cases

TREATMENT OUTCOMES:
- Stable Patients: ${data.stablePatients || 0}
- Patients Requiring Monitoring: ${data.monitoringPatients || 0}
- Patients Discharged: ${data.dischargedPatients || 0}

PROCEDURES PERFORMED:
- ECGs: ${data.ecgCount || 0}
- Echocardiograms: ${data.echoCount || 0}
- Exercise Tolerance Tests: ${data.ettCount || 0}
- Coronary Angiographies: ${data.cagCount || 0}

QUALITY METRICS:
- Average Patient Wait Time: ${data.avgWaitTime || 'N/A'}
- Patient Satisfaction Score: ${data.satisfactionScore || 'N/A'}
- Treatment Success Rate: ${data.successRate || 'N/A'}

RECOMMENDATIONS:
Based on the data collected during this period, the following recommendations are made:
1. Continue monitoring critical cases closely
2. Ensure timely follow-up for chronic conditions
3. Maintain quality standards for diagnostic procedures
4. Consider additional resources for high-volume periods

This report was generated automatically by the DMCH Cardiology Patient Management System.
`
  };

  await generatePDF(content, `clinic-summary-${new Date().toISOString().split('T')[0]}.pdf`);
}
