
'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, PauseCircle, Loader, Wand2, Mic, Square, RefreshCw } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { speechToText } from "@/ai/flows/speech-to-text";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { FeedbackCard } from "@/components/feedback-card";
import { generateReadingPassage } from "@/ai/flows/generate-reading-passage";

interface AudioPlayerProps {
  sentence: string;
}

function AudioPlayer({ sentence }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.onend = () => {
      setIsPlaying(false);
      setHasPlayed(true);
    };
    utteranceRef.current = utterance;

    return () => {
      speechSynthesis.cancel();
    }
  }, [sentence]);

  const handlePlayPause = () => {
    if (hasPlayed) return;

    if (isPlaying) {
      speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      if (speechSynthesis.paused && !hasPlayed) {
        speechSynthesis.resume();
      } else {
        speechSynthesis.speak(utteranceRef.current!);
      }
      setIsPlaying(true);
    }
  };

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
              const result = await analyzeSpeech({ topic: `Repeat the sentence: "${sentence}"`, transcription });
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
  
  const isPlaybackFinished = hasPlayed && !isPlaying;

  return (
    <div className="space-y-4">
      <Card className="flex flex-col sm:flex-row items-center justify-between p-4 space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={handlePlayPause} disabled={isRecording || isPlaybackFinished} className="hover:bg-accent/50 rounded-full">
            {isPlaying ? <PauseCircle className="h-8 w-8 text-primary animate-pulse" /> : <PlayCircle className="h-8 w-8 text-primary" />}
          </Button>
          <div className="w-48 sm:w-64">
             <p className="text-sm text-foreground truncate">{ isPlaybackFinished ? 'Repeat the sentence you heard.' : 'Listen to the sentence.'}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {isPlaying ? "Listen carefully..." : isPlaybackFinished ? "Played" : "Click play to listen"}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
            <Button onClick={handleRecordToggle} size="icon" disabled={isPlaying || isAnalyzing} className={`transition-all duration-300 rounded-full ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                {isRecording ? <Square className="animate-pulse" /> : <Mic />}
            </Button>
        </div>
      </Card>
      <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
    </div>
  );
}

export default function ListeningPage() {
  const [sentences, setSentences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchSentences = useCallback(async () => {
    setIsLoading(true);
    try {
      // Fetch 10 sentences but only use 2 for the listening exercise
      const result = await generateReadingPassage({ topic: "General Knowledge" });
      setSentences(result.sentences.slice(0, 2));
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to generate new sentences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSentences();
  }, [fetchSentences]);

  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Auditory Comprehension</h1>
            <p className="text-muted-foreground mt-2">Listen to the audio clips, record yourself repeating them, and get feedback.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={fetchSentences} disabled={isLoading} variant="outline" className="hidden sm:flex">
            <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> New Sentences
          </Button>
          <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
        </div>
      </header>
       <div className="flex sm:hidden">
          <Button onClick={fetchSentences} disabled={isLoading} variant="outline" className="w-full">
              <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> New Sentences
          </Button>
      </div>
      <Separator />
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
            <Loader className="h-12 w-12 animate-spin text-primary" />
            <p>Generating sentences...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-8 max-w-2xl mx-auto">
          {sentences.map((sentence, index) => (
            <AudioPlayer key={index} sentence={sentence} />
          ))}
        </div>
      )}
    </div>
  );
}
