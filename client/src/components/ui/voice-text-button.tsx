import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { useVoiceRecognition } from "@/hooks/useVoiceRecognition";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface VoiceTextButtonProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function VoiceTextButton({ onTranscript, disabled, className }: VoiceTextButtonProps) {
  const { toast } = useToast();

  const { isListening, isSupported, startListening, stopListening } = useVoiceRecognition({
    continuous: true,
    interimResults: true,
    lang: "en-US",
    onResult: (transcript, isFinal) => {
      if (isFinal) {
        // Send only the new transcript to parent - parent handles accumulation
        const trimmedTranscript = transcript.trim();
        if (trimmedTranscript) {
          onTranscript(trimmedTranscript);
        }
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Voice Recognition Error",
        description: error === "no-speech" 
          ? "No speech detected. Please try again." 
          : `Error: ${error}`,
      });
      stopListening();
    },
  });

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
      toast({
        title: "Listening...",
        description: "Speak now. Click the button again to stop.",
      });
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Button
      type="button"
      variant={isListening ? "destructive" : "outline"}
      size="sm"
      onClick={handleToggle}
      disabled={disabled}
      className={cn(
        "transition-all",
        isListening && "animate-pulse",
        className
      )}
      data-testid="button-voice-input"
    >
      {isListening ? (
        <>
          <MicOff className="h-4 w-4 mr-2" />
          Stop
        </>
      ) : (
        <>
          <Mic className="h-4 w-4 mr-2" />
          Voice
        </>
      )}
    </Button>
  );
}
