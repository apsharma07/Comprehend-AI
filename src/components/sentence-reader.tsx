'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square } from "lucide-react";
import React, { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { speechToText } from "@/ai/flows/speech-to-text";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { FeedbackCard } from "@/components/feedback-card";

interface SentenceReaderProps {
  sentence: string;
}

export function SentenceReader({ sentence }: SentenceReaderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();

  const handleRecordToggle = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      setAnalysisResult(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        toast({ title: "Error", description: "Your browser does not support audio recording.", variant: "destructive" });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = handleTranscription;
        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err) {
        toast({ title: "Error", description: "Please allow microphone access to record audio.", variant: "destructive" });
      }
    }
  };
  
  const handleTranscription = async () => {
      setIsAnalyzing(true);
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
              const { transcription } = await speechToText({ audioDataUri: base64Audio });
              const result = await analyzeSpeech({ topic: `Read the following sentence: "${sentence}"`, transcription });
              setAnalysisResult(result);
          } catch(error) {
              console.error(error);
              toast({
                  title: "Error",
                  description: "Failed to process your response.",
                  variant: "destructive",
              });
          } finally {
              setIsAnalyzing(false);
          }
      };
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col sm:flex-row items-center justify-between p-4 space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
          <p className="text-base leading-relaxed">{sentence}</p>
        </div>
        <div className="flex items-center space-x-2">
            <Button onClick={handleRecordToggle} size="icon" disabled={isAnalyzing} className={`transition-all duration-300 rounded-full ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                {isRecording ? <Square className="animate-pulse" /> : <Mic />}
            </Button>
        </div>
      </Card>
      <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
    </div>
  );
}
