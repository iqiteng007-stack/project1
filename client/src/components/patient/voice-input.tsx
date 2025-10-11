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

// Field mapping for voice commands - maps spoken field names to form field names
const FIELD_MAPPINGS: Record<string, { field: string; example: string }> = {
  'name': { field: 'name', example: 'Name: John Doe' },
  'patient name': { field: 'name', example: 'Patient name: John Doe' },
  'age': { field: 'age', example: 'Age: 45' },
  'gender': { field: 'gender', example: 'Gender: Male/Female' },
  'address': { field: 'address', example: 'Address: 123 Main St' },
  'residence': { field: 'address', example: 'Residence: 123 Main St' },
  'phone': { field: 'phone', example: 'Phone: 01700000000' },
  'mobile': { field: 'phone', example: 'Mobile: 01700000000' },
  'occupation': { field: 'occupation', example: 'Occupation: Teacher' },
  'referred from': { field: 'referredFrom', example: 'Referred from: Doctor' },
  'facilities': { field: 'facilities', example: 'Facilities: General Ward' },
  'chief complaint': { field: 'otherComplaints', example: 'Chief complaint: Chest pain' },
  'complaints': { field: 'otherComplaints', example: 'Complaints: Shortness of breath' },
  'blood pressure': { field: 'systolicBP', example: 'Blood pressure: 120/80' },
  'pulse': { field: 'pulse', example: 'Pulse: 72' },
  'diagnosis': { field: 'diagnosis', example: 'Diagnosis: Hypertension' },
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
        const match = lowerText.match(pattern);
        if (match && match[1]) {
          let value = match[1].trim();
          
          // Special handling for specific fields
          if (mapping.field === 'age') {
            const ageMatch = value.match(/(\d+)/);
            if (ageMatch) {
              value = ageMatch[1];
              form.setValue(mapping.field, parseInt(value));
              toast({
                title: 'Field Updated',
                description: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: ${value}`,
              });
              return;
            }
          } else if (mapping.field === 'gender') {
            if (value.includes('male') && !value.includes('female')) {
              form.setValue(mapping.field, 'M');
            } else if (value.includes('female')) {
              form.setValue(mapping.field, 'F');
            } else if (value.includes('other')) {
              form.setValue(mapping.field, 'O');
            }
            toast({
              title: 'Field Updated',
              description: `Gender set`,
            });
            return;
          } else if (mapping.field === 'systolicBP' && value.includes('/')) {
            // Handle blood pressure like "120/80"
            const [systolic, diastolic] = value.split('/').map(v => parseInt(v.trim()));
            if (!isNaN(systolic)) form.setValue('systolicBP', systolic);
            if (!isNaN(diastolic)) form.setValue('diastolicBP', diastolic);
            toast({
              title: 'Field Updated',
              description: `Blood Pressure: ${systolic}/${diastolic}`,
            });
            return;
          } else if (mapping.field === 'referredFrom') {
            // Map to dropdown values
            if (value.includes('doctor')) {
              form.setValue(mapping.field, 'Doctor');
            } else if (value.includes('hospital')) {
              form.setValue(mapping.field, 'Hospital');
            } else {
              form.setValue(mapping.field, 'Others');
            }
            toast({
              title: 'Field Updated',
              description: `Referred from: ${form.getValues(mapping.field)}`,
            });
            return;
          } else {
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
        description: `Said: "${text}". Try: "Name: John Doe" or "Age: 45"`,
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
          <div className="mt-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium">💡 How to use voice input:</p>
            <ul className="list-disc list-inside space-y-0.5 ml-2">
              <li>Click "Start Voice Input"</li>
              <li>Speak clearly: "Name: John Doe"</li>
              <li>Or say: "Age: 45", "Gender: Male"</li>
              <li>Form fields will auto-fill</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
