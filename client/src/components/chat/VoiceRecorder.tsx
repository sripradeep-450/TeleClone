import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send, Square, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

interface VoiceRecorderProps {
  onSendVoice: (blob: File, durationSec: number) => Promise<void>;
  disabled?: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onSendVoice, disabled }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shouldSendRef = useRef(false);
  const durationRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      shouldSendRef.current = false;
      durationRef.current = 0;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);

        if (shouldSendRef.current && chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          const ext = mimeType.includes('webm') ? 'webm' : 'ogg';
          const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: mimeType });
          await onSendVoice(file, Math.max(1, durationRef.current));
        }

        setIsRecording(false);
        setSeconds(0);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setSeconds(0);

      timerRef.current = window.setInterval(() => {
        durationRef.current += 1;
        setSeconds(durationRef.current);
      }, 1000);
    } catch {
      toast.error('Microphone permission denied or unavailable.');
    }
  };

  const stopAndSend = () => {
    shouldSendRef.current = true;
    mediaRecorderRef.current?.stop();
  };

  const cancelRecording = () => {
    shouldSendRef.current = false;
    mediaRecorderRef.current?.stop();
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isRecording) {
    return (
      <div className="flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-destructive" />
        <span className="min-w-[36px] text-xs font-semibold tabular-nums text-destructive">
          {formatTimer(seconds)}
        </span>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={cancelRecording}
          title="Cancel voice message"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          className="h-8 w-8"
          onClick={stopAndSend}
          title="Send voice message"
        >
          {seconds < 1 ? <Square className="h-3.5 w-3.5" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      disabled={disabled}
      onClick={startRecording}
      className="text-muted-foreground hover:text-[#3390EC]"
      title="Record voice message"
    >
      <Mic className="h-5 w-5" />
    </Button>
  );
};
