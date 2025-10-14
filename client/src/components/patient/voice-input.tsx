import { useState, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Volume2, X } from 'lucide-react';
import { useVoiceRecognition } from '@/hooks/useVoiceRecognition';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface VoiceInputProps {
  form: UseFormReturn<any>;
}

// Comprehensive field mapping for voice commands
const FIELD_MAPPINGS: Record<string, { field: string; example: string; type: string; value?: string }> = {
  // Basic Information
  'name': { field: 'name', example: 'Name: John Doe', type: 'text' },
  'patient name': { field: 'name', example: 'Patient name: John Doe', type: 'text' },
  'age': { field: 'age', example: 'Age: 45', type: 'number' },
  'gender': { field: 'gender', example: 'Gender: Male/Female/Other', type: 'dropdown' },
  'address': { field: 'address', example: 'Address: 123 Main St', type: 'text' },
  'residence': { field: 'address', example: 'Residence: 123 Main St', type: 'text' },
  'phone': { field: 'phone', example: 'Phone: 01700000000', type: 'text' },
  'mobile': { field: 'phone', example: 'Mobile: 01700000000', type: 'text' },
  'occupation': { field: 'occupation', example: 'Occupation: Teacher', type: 'text' },
  'registration': { field: 'registrationNo', example: 'Registration: DMC-2024-001', type: 'text' },
  'registration number': { field: 'registrationNo', example: 'Registration number: DMC-2024-001', type: 'text' },
  
  // Visit Information
  'referred from': { field: 'referredFrom', example: 'Referred from: Doctor/Hospital/Others', type: 'dropdown' },
  'facilities': { field: 'facilities', example: 'Facilities: General Ward', type: 'text' },
  'visit day': { field: 'visitDay', example: 'Visit day: Sunday/Monday/Tuesday/Wednesday', type: 'dropdown' },
  
  // Clinical
  'diagnosis': { field: 'diagnosis', example: 'Diagnosis: Hypertension', type: 'text' },
  'blood pressure': { field: 'systolicBP', example: 'Blood pressure: 120/80', type: 'bp' },
  'pulse': { field: 'pulse', example: 'Pulse: 72', type: 'number' },
  'pulse rhythm': { field: 'pulseRhythm', example: 'Pulse rhythm: Regular/Irregular', type: 'dropdown' },
  
  // Complaints
  'complaints': { field: 'otherComplaints', example: 'Complaints: Shortness of breath', type: 'text' },
  'other complaints': { field: 'otherComplaints', example: 'Other complaints: Chest pain', type: 'text' },
  'chief complaint': { field: 'chiefComplaint', example: 'Chief complaint: Asymptomatic/Chest Pain/Dyspnoea/Palpitations/Syncope/TIA/Others', type: 'dropdown' },
  
  // Risk Factors (Yes/No Radio buttons)
  'hypertension': { field: 'hypertension', example: 'Hypertension: Yes/No', type: 'boolean' },
  'diabetes': { field: 'diabetesMellitus', example: 'Diabetes: Yes/No', type: 'boolean' },
  'diabetes mellitus': { field: 'diabetesMellitus', example: 'Diabetes mellitus: Yes/No', type: 'boolean' },
  'dyslipidemia': { field: 'dyslipidemia', example: 'Dyslipidemia: Yes/No', type: 'boolean' },
  'smoking': { field: 'smokingStatus', example: 'Smoking: Current/Former/Never', type: 'dropdown' },
  'smoking status': { field: 'smokingStatus', example: 'Smoking status: Current/Former/Never', type: 'dropdown' },
  'alcohol': { field: 'alcoholHistory', example: 'Alcohol: Non/Light/Moderate/High/Heavy', type: 'dropdown' },
  'alcohol history': { field: 'alcoholHistory', example: 'Alcohol history: Non/Light/Moderate', type: 'dropdown' },
  'tobacco': { field: 'otherTobaccoProducts', example: 'Tobacco: Chewing/Snuff/Snus/ENDs', type: 'tobacco' },
  'other tobacco': { field: 'otherTobaccoProducts', example: 'Other tobacco: Chewing Snuff', type: 'tobacco' },
  'family history': { field: 'familyHistoryCAD', example: 'Family history: Yes/No', type: 'boolean' },
  'rheumatic fever': { field: 'rheumaticFever', example: 'Rheumatic fever: Yes/No', type: 'boolean' },
  'physical inactivity': { field: 'physicalInactivity', example: 'Physical inactivity: Yes/No', type: 'boolean' },
  'consanguinity': { field: 'consanguinity', example: 'Consanguinity: Yes/No', type: 'boolean' },
  'birth history': { field: 'birthHistory', example: 'Birth history: Term/Preterm/NICU', type: 'dropdown' },
  'recurrent rti': { field: 'recurrentRTI', example: 'Recurrent RTI: Yes/No', type: 'boolean' },
  'failure to thrive': { field: 'failureToThrive', example: 'Failure to thrive: Yes/No', type: 'boolean' },
  'badl': { field: 'badl', example: 'BADL: Independent/Partially Dependent/Totally Dependent', type: 'dropdown' },
  'previous mi': { field: 'previousMI', example: 'Previous MI: Yes/No', type: 'checkbox_single' },
  'pci': { field: 'previousPCI', example: 'PCI: Yes/No', type: 'checkbox_single' },
  'cabg': { field: 'previousCABG', example: 'CABG: Yes/No', type: 'checkbox_single' },
  'hospital admission': { field: 'pastHospitalAdmission', example: 'Hospital admission: Yes/No', type: 'boolean' },
  'past hospital admission': { field: 'pastHospitalAdmission', example: 'Past hospital admission: Yes/No', type: 'boolean' },
  
  // Comorbidities (checkboxes)
  'comorbidity': { field: 'comorbidities', example: 'Comorbidity: CKD/COPD/CVD', type: 'comorbidity' },
  'ckd': { field: 'comorbidities', example: 'CKD: Yes', type: 'comorbidity_item', value: 'CKD' },
  'copd': { field: 'comorbidities', example: 'COPD: Yes', type: 'comorbidity_item', value: 'COPD' },
  'cvd': { field: 'comorbidities', example: 'CVD: Yes', type: 'comorbidity_item', value: 'CVD' },
  'pvd': { field: 'comorbidities', example: 'PVD: Yes', type: 'comorbidity_item', value: 'PVD' },
  'thyroid': { field: 'comorbidities', example: 'Thyroid: Yes', type: 'comorbidity_item', value: 'Thyroid disorder' },
  'liver disease': { field: 'comorbidities', example: 'Liver disease: Yes', type: 'comorbidity_item', value: 'Liver Disease' },
  'malignancy': { field: 'comorbidities', example: 'Malignancy: Yes', type: 'comorbidity_item', value: 'Malignancy' },
  'ctd': { field: 'comorbidities', example: 'CTD: Yes', type: 'comorbidity_item', value: 'CTD' },
  'dementia': { field: 'comorbidities', example: 'Dementia: Yes', type: 'comorbidity_item', value: 'Dementia' },
  'hiv': { field: 'comorbidities', example: 'HIV: Yes', type: 'comorbidity_item', value: 'HIV' },
  
  // Clinical Examination
  'bmi': { field: 'bmi', example: 'BMI: 25.5', type: 'decimal' },
  'spo2': { field: 'spo2WithO2', example: 'SPO2: 98', type: 'number' },
  'anemia': { field: 'anemia', example: 'Anemia: Present/Absent', type: 'present_absent' },
  'cyanosis': { field: 'cyanosis', example: 'Cyanosis: Present/Absent', type: 'present_absent' },
  'clubbing': { field: 'clubbing', example: 'Clubbing: Present/Absent', type: 'present_absent' },
  'edema': { field: 'edema', example: 'Edema: Present/Absent', type: 'present_absent' },
  'symptom duration': { field: 'symptomDuration', example: 'Symptom duration: 2 weeks', type: 'text' },
  'duration': { field: 'symptomDuration', example: 'Duration: 3 months', type: 'text' },
  
  // Lab Values - CBC
  'hemoglobin': { field: 'hemoglobin', example: 'Hemoglobin: 12.5', type: 'decimal' },
  'hematocrit': { field: 'hematocrit', example: 'Hematocrit: 40.5', type: 'decimal' },
  'mcv': { field: 'mcv', example: 'MCV: 85', type: 'number' },
  'mch': { field: 'mch', example: 'MCH: 28.5', type: 'decimal' },
  'mchc': { field: 'mchc', example: 'MCHC: 33.5', type: 'decimal' },
  'neutrophils': { field: 'neutrophils', example: 'Neutrophils: 60.5', type: 'decimal' },
  'lymphocytes': { field: 'lymphocytes', example: 'Lymphocytes: 30.2', type: 'decimal' },
  'monocytes': { field: 'monocytes', example: 'Monocytes: 5.5', type: 'decimal' },
  'eosinophils': { field: 'eosinophils', example: 'Eosinophils: 2.5', type: 'decimal' },
  'basophils': { field: 'basophils', example: 'Basophils: 0.5', type: 'decimal' },
  'platelet': { field: 'plateletCount', example: 'Platelet: 250000', type: 'number' },
  'mpv': { field: 'mpv', example: 'MPV: 9.5', type: 'decimal' },
  
  // ECHO
  'lvpwd': { field: 'lvpwd', example: 'LVPWd: 10', type: 'number' },
  'lvids': { field: 'lvids', example: 'LVIDs: 32', type: 'number' },
  'aorta': { field: 'aorta', example: 'Aorta: 30', type: 'number' },
  'acs': { field: 'acs', example: 'ACS: 25', type: 'number' },
  'wall motion': { field: 'wallMotion', example: 'Wall motion: Normal', type: 'text' },
  
  // Thyroid Function
  'ft3': { field: 'ft3', example: 'FT3: 3.5', type: 'decimal' },
  'ft4': { field: 'ft4', example: 'FT4: 1.2', type: 'decimal' },
  'tsh': { field: 'tsh', example: 'TSH: 2.5', type: 'decimal' },
  
  // Iron Studies
  'serum iron': { field: 'serumIron', example: 'Serum iron: 80.5', type: 'decimal' },
  'serum ferritin': { field: 'serumFerritin', example: 'Serum ferritin: 150.5', type: 'decimal' },
  'tibc': { field: 'tibc', example: 'TIBC: 350.5', type: 'decimal' },
  'tsat': { field: 'tsat', example: 'TSAT: 25.5', type: 'decimal' },
  
  // Bone/Mineral Tests
  'serum calcium': { field: 'serumCalcium', example: 'Serum calcium: 9.5', type: 'decimal' },
  'serum phosphate': { field: 'serumPhosphate', example: 'Serum phosphate: 3.5', type: 'decimal' },
  'ipth': { field: 'iPTH', example: 'iPTH: 45.5', type: 'decimal' },
  
  // Kidney Tests
  'blood urea': { field: 'bloodUrea', example: 'Blood urea: 35.5', type: 'decimal' },
  'serum uric acid': { field: 'serumUricAcid', example: 'Serum uric acid: 6.5', type: 'decimal' },
  'uric acid': { field: 'serumUricAcid', example: 'Uric acid: 6.5', type: 'decimal' },
  
  // CIMT
  'cimt right': { field: 'cimtRight', example: 'CIMT right: 0.65', type: 'decimal' },
  'cimt left': { field: 'cimtLeft', example: 'CIMT left: 0.68', type: 'decimal' },
  
  // Findings
  'ecg': { field: 'ecgFindings', example: 'ECG: Normal sinus rhythm', type: 'text' },
  'lung findings': { field: 'lungBaseFindings', example: 'Lung findings: Clear', type: 'text' },
  'precordium': { field: 'precordiumFindings', example: 'Precordium: Normal S1 S2', type: 'text' },
};

export function VoiceInput({ form }: VoiceInputProps) {
  const [isActive, setIsActive] = useState(false);
  const { toast } = useToast();

  const { isListening, transcript, isSupported, startListening, stopListening, resetTranscript } = useVoiceRecognition({
    continuous: true,
    interimResults: true,
    lang: 'en-US',
    onResult: (text, isFinal) => {
      if (isFinal) {
        processVoiceCommand(text);
      }
    },
    onError: (error) => {
      toast({
        title: 'Voice Recognition Error',
        description: error === 'no-speech' ? 'No speech detected. Please try again.' : `Error: ${error}`,
        variant: 'destructive',
      });
    },
  });

  // Process voice command and map to form fields
  const processVoiceCommand = (text: string) => {
    const lowerText = text.toLowerCase().trim();
    
    // Try to match field patterns like "name is John Doe" or "name: John Doe"
    for (const [keyword, mapping] of Object.entries(FIELD_MAPPINGS)) {
      const patterns = [
        new RegExp(`${keyword}\\s*:?\\s*(.+?)(?:\\.|$)`, 'i'),
        new RegExp(`${keyword}\\s+is\\s+(.+?)(?:\\.|$)`, 'i'),
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern); // Use original text to preserve casing
        if (match && match[1]) {
          let value = match[1].trim();
          const lowerValue = value.toLowerCase();
          
          // Handle different field types
          if (mapping.type === 'number') {
            const numMatch = value.match(/(\d+)/);
            if (numMatch) {
              value = numMatch[1];
              form.setValue(mapping.field, parseInt(value));
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: ${value}`,
              });
              return;
            }
          } else if (mapping.type === 'boolean') {
            // Radio buttons (Yes/No)
            const isYes = lowerValue.includes('yes') || lowerValue.includes('positive') || lowerValue.includes('true');
            const isNo = lowerValue.includes('no') || lowerValue.includes('negative') || lowerValue.includes('false');
            
            if (isYes) {
              form.setValue(mapping.field, true);
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Yes`,
              });
              return;
            } else if (isNo) {
              form.setValue(mapping.field, false);
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: No`,
              });
              return;
            }
          } else if (mapping.type === 'decimal') {
            // Handle decimal numbers (BMI, hemoglobin, etc.)
            const decimalMatch = value.match(/(\d+\.?\d*)/);
            if (decimalMatch) {
              value = decimalMatch[1];
              form.setValue(mapping.field, parseFloat(value));
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: ${value}`,
              });
              return;
            }
          } else if (mapping.type === 'checkbox_single') {
            // Single checkbox fields (previousMI, previousPCI, previousCABG)
            const isChecked = lowerValue.includes('yes') || lowerValue.includes('positive') || lowerValue.includes('true');
            if (isChecked) {
              form.setValue(mapping.field, true);
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Yes`,
              });
              return;
            }
          } else if (mapping.type === 'comorbidity') {
            // Handle adding multiple comorbidities to array
            const comorbidityMap: Record<string, string> = {
              'ckd': 'CKD',
              'copd': 'COPD',
              'stroke': 'Stroke',
              'pvd': 'PVD',
              'thyroid': 'Thyroid disorder',
              'rheumatologic': 'Rheumatologic Diseases',
              'rheumatologic diseases': 'Rheumatologic Diseases',
            };
            
            const currentComorbidities = form.getValues('comorbidities') || [];
            let added = false;
            
            for (const [key, comorbidity] of Object.entries(comorbidityMap)) {
              if (lowerValue.includes(key)) {
                if (!currentComorbidities.includes(comorbidity)) {
                  currentComorbidities.push(comorbidity);
                  added = true;
                }
              }
            }
            
            if (added) {
              form.setValue('comorbidities', currentComorbidities);
              toast({
                title: 'Comorbidities Added',
                description: `Added ${currentComorbidities.length} comorbidities`,
              });
            }
            return;
          } else if (mapping.type === 'comorbidity_item') {
            // Handle adding individual comorbidities to array
            const isAdding = lowerValue.includes('yes') || lowerValue.includes('positive') || lowerValue.includes('present');
            if (isAdding && mapping.value) {
              const currentComorbidities = form.getValues('comorbidities') || [];
              if (!currentComorbidities.includes(mapping.value)) {
                form.setValue('comorbidities', [...currentComorbidities, mapping.value]);
                toast({
                  title: 'Comorbidity Added',
                  description: mapping.value,
                });
              }
              return;
            }
          } else if (mapping.type === 'tobacco') {
            // Handle adding multiple tobacco products to array
            const tobaccoMap: Record<string, string> = {
              'chewing': 'Chewing',
              'snuff': 'Snuff',
              'snus': 'Snus',
              'ends': 'ENDs',
            };
            
            const currentTobacco = form.getValues('otherTobaccoProducts') || [];
            let added = false;
            
            for (const [key, tobacco] of Object.entries(tobaccoMap)) {
              if (lowerValue.includes(key)) {
                if (!currentTobacco.includes(tobacco)) {
                  currentTobacco.push(tobacco);
                  added = true;
                }
              }
            }
            
            if (added) {
              form.setValue('otherTobaccoProducts', currentTobacco);
              toast({
                title: 'Tobacco Products Added',
                description: `Added ${currentTobacco.length} products`,
              });
            }
            return;
          } else if (mapping.type === 'present_absent') {
            // Handle present/absent dropdown fields (anemia, cyanosis, clubbing, edema)
            const isPresent = lowerValue.includes('present') || lowerValue.includes('yes') || lowerValue.includes('positive');
            const isAbsent = lowerValue.includes('absent') || lowerValue.includes('no') || lowerValue.includes('negative');
            
            if (isPresent) {
              form.setValue(mapping.field, true);
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Present`,
              });
              return;
            } else if (isAbsent) {
              form.setValue(mapping.field, false);
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Absent`,
              });
              return;
            }
          } else if (mapping.type === 'checkbox') {
            // Chief complaints - handle adding to array
            const complaintMappings: Record<string, string> = {
              'chest pain': 'Chest Pain',
              'dyspnoea': 'Dyspnoea',
              'dyspnea': 'Dyspnoea',
              'breathless': 'Dyspnoea',
              'shortness of breath': 'Dyspnoea',
              'palpitations': 'Palpitations',
              'palpitation': 'Palpitations',
              'syncope': 'Syncope',
              'fainting': 'Syncope',
            };
            
            for (const [key, complaint] of Object.entries(complaintMappings)) {
              if (value.toLowerCase().includes(key)) {
                const currentComplaints = form.getValues('chiefComplaints') || [];
                if (!currentComplaints.includes(complaint)) {
                  form.setValue('chiefComplaints', [...currentComplaints, complaint]);
                  toast({
                    title: 'Complaint Added',
                    description: complaint,
                  });
                }
                return;
              }
            }
          } else if (mapping.type === 'bp' && lowerValue.includes('/')) {
            // Handle blood pressure like "120/80"
            const [systolic, diastolic] = value.split('/').map(v => parseInt(v.trim()));
            if (!isNaN(systolic)) form.setValue('systolicBP', systolic);
            if (!isNaN(diastolic)) form.setValue('diastolicBP', diastolic);
            toast({
              title: 'Field Updated',
              description: `Blood Pressure: ${systolic}/${diastolic}`,
            });
            return;
          } else if (mapping.type === 'dropdown') {
            // Handle various dropdown options
            if (mapping.field === 'gender') {
              if (lowerValue.includes('male') && !lowerValue.includes('female')) {
                form.setValue(mapping.field, 'M');
                toast({ title: 'Field Updated', description: 'Gender: Male' });
              } else if (lowerValue.includes('female')) {
                form.setValue(mapping.field, 'F');
                toast({ title: 'Field Updated', description: 'Gender: Female' });
              } else if (lowerValue.includes('other')) {
                form.setValue(mapping.field, 'O');
                toast({ title: 'Field Updated', description: 'Gender: Other' });
              }
              return;
            } else if (mapping.field === 'referredFrom') {
              if (lowerValue.includes('doctor')) {
                form.setValue(mapping.field, 'Doctor');
                toast({ title: 'Field Updated', description: 'Referred from: Doctor' });
              } else if (lowerValue.includes('hospital')) {
                form.setValue(mapping.field, 'Hospital');
                toast({ title: 'Field Updated', description: 'Referred from: Hospital' });
              } else if (lowerValue.includes('other')) {
                form.setValue(mapping.field, 'Others');
                toast({ title: 'Field Updated', description: 'Referred from: Others' });
              }
              return;
            } else if (mapping.field === 'smokingStatus') {
              if (lowerValue.includes('current')) {
                form.setValue(mapping.field, 'current');
                toast({ title: 'Field Updated', description: 'Smoking: Current' });
              } else if (lowerValue.includes('former') || lowerValue.includes('ex')) {
                form.setValue(mapping.field, 'former');
                toast({ title: 'Field Updated', description: 'Smoking: Former' });
              } else if (lowerValue.includes('never') || lowerValue.includes('non')) {
                form.setValue(mapping.field, 'never');
                toast({ title: 'Field Updated', description: 'Smoking: Never' });
              }
              return;
            } else if (mapping.field === 'alcoholHistory') {
              if (lowerValue.includes('non')) {
                form.setValue(mapping.field, 'non');
                toast({ title: 'Field Updated', description: 'Alcohol: Non' });
              } else if (lowerValue.includes('light')) {
                form.setValue(mapping.field, 'light');
                toast({ title: 'Field Updated', description: 'Alcohol: Light' });
              } else if (lowerValue.includes('moderate')) {
                form.setValue(mapping.field, 'moderate');
                toast({ title: 'Field Updated', description: 'Alcohol: Moderate' });
              } else if (lowerValue.includes('high')) {
                form.setValue(mapping.field, 'high');
                toast({ title: 'Field Updated', description: 'Alcohol: High' });
              } else if (lowerValue.includes('heavy')) {
                form.setValue(mapping.field, 'heavy');
                toast({ title: 'Field Updated', description: 'Alcohol: Heavy' });
              }
              return;
            } else if (mapping.field === 'visitDay') {
              const days = ['sunday', 'monday', 'tuesday', 'wednesday'];
              for (const day of days) {
                if (lowerValue.includes(day)) {
                  const capitalizedDay = day.charAt(0).toUpperCase() + day.slice(1);
                  form.setValue(mapping.field, capitalizedDay);
                  toast({ title: 'Field Updated', description: `Visit Day: ${capitalizedDay}` });
                  return;
                }
              }
            } else if (mapping.field === 'birthHistory') {
              if (lowerValue.includes('term') && !lowerValue.includes('preterm')) {
                form.setValue(mapping.field, 'term');
                toast({ title: 'Field Updated', description: 'Birth History: Term' });
              } else if (lowerValue.includes('preterm') || lowerValue.includes('pre-term')) {
                form.setValue(mapping.field, 'preterm');
                toast({ title: 'Field Updated', description: 'Birth History: Preterm' });
              } else if (lowerValue.includes('nicu')) {
                form.setValue(mapping.field, 'nicu');
                toast({ title: 'Field Updated', description: 'Birth History: NICU' });
              }
              return;
            } else if (mapping.field === 'pulseRhythm') {
              if (lowerValue.includes('regular')) {
                form.setValue(mapping.field, 'regular');
                toast({ title: 'Field Updated', description: 'Pulse Rhythm: Regular' });
              } else if (lowerValue.includes('irregular')) {
                form.setValue(mapping.field, 'irregular');
                toast({ title: 'Field Updated', description: 'Pulse Rhythm: Irregular' });
              }
              return;
            } else if (mapping.field === 'chiefComplaint') {
              if (lowerValue.includes('asymptomatic')) {
                form.setValue(mapping.field, 'Asymptomatic');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Asymptomatic' });
              } else if (lowerValue.includes('chest pain')) {
                form.setValue(mapping.field, 'Chest Pain');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Chest Pain' });
              } else if (lowerValue.includes('dyspnoea') || lowerValue.includes('dyspnea') || lowerValue.includes('breathless')) {
                form.setValue(mapping.field, 'Dyspnoea');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Dyspnoea' });
              } else if (lowerValue.includes('palpitation')) {
                form.setValue(mapping.field, 'Palpitations');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Palpitations' });
              } else if (lowerValue.includes('syncope')) {
                form.setValue(mapping.field, 'Syncope');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Syncope' });
              } else if (lowerValue.includes('tia')) {
                form.setValue(mapping.field, 'TIA');
                toast({ title: 'Field Updated', description: 'Chief Complaint: TIA' });
              } else if (lowerValue.includes('other')) {
                form.setValue(mapping.field, 'Others');
                toast({ title: 'Field Updated', description: 'Chief Complaint: Others' });
              }
              return;
            } else if (mapping.field === 'badl') {
              if (lowerValue.includes('independent')) {
                form.setValue(mapping.field, 'Independent');
                toast({ title: 'Field Updated', description: 'BADL: Independent' });
              } else if (lowerValue.includes('partially')) {
                form.setValue(mapping.field, 'Partially Dependent');
                toast({ title: 'Field Updated', description: 'BADL: Partially Dependent' });
              } else if (lowerValue.includes('totally')) {
                form.setValue(mapping.field, 'Totally Dependent');
                toast({ title: 'Field Updated', description: 'BADL: Totally Dependent' });
              }
              return;
            }
          } else {
            // Default handler for text fields and any unmapped types
            form.setValue(mapping.field, value);
            toast({
              title: 'Field Updated',
              description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: ${value}`,
            });
            return;
          }
        }
      }
    }

    // If no specific field matched, show what was said
    if (lowerText) {
      toast({
        title: 'Voice Captured',
        description: `Said: "${text}". Try: "Hypertension: Yes" or "Gender: Male"`,
        duration: 3000,
      });
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  const handleClose = () => {
    stopListening();
    resetTranscript();
    setIsActive(false);
  };

  useEffect(() => {
    if (!isListening && isActive) {
      setIsActive(false);
    }
  }, [isListening, isActive]);

  if (!isSupported) {
    return (
      <Card className="mb-4 border-amber-200 bg-amber-50">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <MicOff className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-900">Voice Recognition Not Available</p>
              <p className="text-xs text-amber-700 mt-1">
                Your browser doesn't support voice recognition. Please use Chrome, Edge, or Safari.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("mb-4 transition-all", isListening && "border-blue-500 shadow-lg")}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              type="button"
              size="sm"
              variant={isListening ? "default" : "outline"}
              onClick={toggleListening}
              className={cn(
                "transition-all",
                isListening && "bg-red-500 hover:bg-red-600 animate-pulse"
              )}
              data-testid="button-voice-input"
            >
              {isListening ? (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Listening...
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Start Voice Input
                </>
              )}
            </Button>
            
            {isListening && (
              <Badge variant="secondary" className="animate-pulse">
                <Volume2 className="h-3 w-3 mr-1" />
                Recording
              </Badge>
            )}
          </div>

          {(isListening || transcript) && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleClose}
              data-testid="button-close-voice"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {transcript && (
          <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-medium text-blue-900 mb-1">Recognized Speech:</p>
            <p className="text-sm text-blue-800">{transcript}</p>
          </div>
        )}

        {!isListening && !transcript && (
          <div className="mt-3 text-xs text-muted-foreground space-y-2">
            <p className="font-medium">💡 Voice Commands Examples:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1 ml-2">
              <ul className="list-disc list-inside space-y-0.5">
                <li><strong>Name:</strong> John Doe</li>
                <li><strong>Age:</strong> 45</li>
                <li><strong>Gender:</strong> Male/Female</li>
                <li><strong>Mobile:</strong> 01700000000</li>
                <li><strong>Diagnosis:</strong> Hypertension</li>
              </ul>
              <ul className="list-disc list-inside space-y-0.5">
                <li><strong>Blood pressure:</strong> 120/80</li>
                <li><strong>Pulse:</strong> 72</li>
                <li><strong>BMI:</strong> 25.5</li>
                <li><strong>SPO2:</strong> 98</li>
                <li><strong>Smoking:</strong> Never</li>
              </ul>
              <ul className="list-disc list-inside space-y-0.5">
                <li><strong>Hypertension:</strong> Yes/No</li>
                <li><strong>Diabetes:</strong> Yes/No</li>
                <li><strong>Anemia:</strong> Present/Absent</li>
                <li><strong>CKD:</strong> Yes</li>
                <li><strong>Chief complaint:</strong> Chest Pain</li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
