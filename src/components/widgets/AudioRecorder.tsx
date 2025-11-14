'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Mic, Pause, Play, Trash2, Loader2, Save, AlertCircle, RefreshCw } from 'lucide-react';
import { transcribeAudio } from '@/ai/flows/transcribe-audio-flow';
import { uploadFileAction } from '@/app/(app)/actions/upload-actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface AudioRecorderValue {
  audioUrl?: string;
  transcription?: string;
}

interface AudioRecorderProps {
  value?: AudioRecorderValue;
  onChange: (value: AudioRecorderValue | undefined) => void;
  label?: string;
}

type RecordingStatus = 'idle' | 'recording' | 'paused' | 'stopped';

export function AudioRecorder({ value, onChange, label = "Audio Memo" }: AudioRecorderProps) {
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(value?.audioUrl || null);
  const [transcription, setTranscription] = useState<string | null>(value?.transcription || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      // Cleanup: stop media stream if component unmounts
      if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPermissionError(false);
      return stream;
    } catch (error) {
      console.error("Microphone permission denied:", error);
      setPermissionError(true);
      return null;
    }
  };

  const startRecording = async () => {
    const stream = await requestMicrophonePermission();
    if (!stream) return;

    setStatus('recording');
    mediaRecorderRef.current = new MediaRecorder(stream);
    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };
    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      setAudioBlob(blob);
      setAudioUrl(URL.createObjectURL(blob));
      audioChunksRef.current = [];
      stream.getTracks().forEach(track => track.stop());
    };
    mediaRecorderRef.current.start();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setStatus('stopped');
    }
  };

  const resetRecording = () => {
    setStatus('idle');
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscription(null);
    onChange(undefined);
  };
  
  const handleSave = async () => {
    if (!audioBlob) return;
    
    setIsProcessing(true);
    
    try {
        const formData = new FormData();
        formData.append('file', audioBlob, 'audio.webm');
        formData.append('path', 'audio-memos');

        const uploadResult = await uploadFileAction(formData);

        if (uploadResult.error || !uploadResult.downloadURL) {
            throw new Error(uploadResult.error || 'Upload failed');
        }

        const uploadedUrl = uploadResult.downloadURL;
        
        toast({ title: "Transcribing audio...", description: "This may take a moment." });

        const transcriptionResult = await transcribeAudio({ audioUrl: uploadedUrl });
        
        if (!transcriptionResult || typeof transcriptionResult.transcription !== 'string') {
          throw new Error('Transcription service returned an invalid result.');
        }

        setAudioUrl(uploadedUrl);
        setTranscription(transcriptionResult.transcription);
        onChange({ audioUrl: uploadedUrl, transcription: transcriptionResult.transcription });
        
        toast({ title: "Success!", description: "Audio saved and transcribed." });
        
    } catch (error: any) {
        console.error("Error saving or transcribing audio:", error);
        toast({
            variant: 'destructive',
            title: "Processing Failed",
            description: error.message || "Could not save or transcribe the audio."
        });
    } finally {
        setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Microphone Access Denied</AlertTitle>
            <AlertDescription>
              Please enable microphone permissions in your browser settings to record audio.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-center gap-4">
          {status === 'idle' && (
            <Button onClick={startRecording} size="lg" className="w-20 h-20 rounded-full" disabled={isProcessing}>
              <Mic className="h-8 w-8" />
            </Button>
          )}

          {status === 'recording' && (
            <Button onClick={stopRecording} size="lg" className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-700" disabled={isProcessing}>
              <Pause className="h-8 w-8" />
            </Button>
          )}

          {(status === 'stopped' || audioUrl) && (
            <>
              <Button onClick={resetRecording} variant="outline" size="icon" disabled={isProcessing}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <audio ref={audioRef} src={audioUrl || ''} controls className="w-full" />
              <Button onClick={handleSave} size="icon" disabled={isProcessing}>
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              </Button>
            </>
          )}
        </div>
        
        {isProcessing && (
             <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing audio...</span>
            </div>
        )}
        
        {transcription && (
          <div className="space-y-2 pt-4">
            <Label>Transcription</Label>
            <Textarea value={transcription} readOnly rows={4} className="bg-secondary/50" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
