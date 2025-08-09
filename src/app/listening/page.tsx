
'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, PauseCircle, Clock, Loader, Wand2, Mic, Square } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useRef } from "react";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { useToast } from "@/hooks/use-toast";
import { speechToText } from "@/ai/flows/speech-to-text";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { FeedbackCard } from "@/components/feedback-card";

const sentencesToGenerate = [
  "The quick brown fox jumps over the lazy dog.",
  "A journey of a thousand miles begins with a single step.",
  "To be or not to be, that is the question.",
  "All that glitters is not gold.",
  "The early bird catches the worm.",
];

interface AudioPlayerProps {
  sentence: string;
  startGeneration: boolean;
}

function AudioPlayer({ sentence, startGeneration }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [duration, setDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    const generateAudio = async () => {
      if (!startGeneration) return;
      setIsLoading(true);
      try {
        const result = await textToSpeech({ text: sentence });
        setAudioDataUri(result.audioDataUri);
      } catch (error) {
        console.error("Failed to generate audio:", error);
        toast({
          title: "Error",
          description: "Could not generate audio for a clip.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    generateAudio();
  }, [sentence, toast, startGeneration]);

  useEffect(() => {
    if (audioDataUri && !audioRef.current) {
        const audio = new Audio(audioDataUri);
        audioRef.current = audio;
        audio.onloadedmetadata = () => {
          setDuration(audio.duration);
        };
        audio.ontimeupdate = () => {
          if (!audio.duration) return;
          setProgress((audio.currentTime / audio.duration) * 100);
        };
        audio.onended = () => {
          setIsPlaying(false);
          setProgress(100);
          setHasPlayed(true);
        };
    }
  }, [audioDataUri]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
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
  
  const displayDuration = Math.round(duration);
  const isPlaybackFinished = hasPlayed && !isPlaying && progress >= 100;

  if (isLoading) {
    return (
        <Card className="flex items-center justify-between p-4 space-x-4 animate-pulse">
            <div className="flex items-center space-x-4">
                <Loader className="h-8 w-8 text-muted" />
                <div className="w-48 sm:w-64">
                    <div className="h-2 bg-muted rounded-full"></div>
                    <p className="text-xs text-muted-foreground mt-1">Generating audio...</p>
                </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>...</span>
            </div>
        </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col sm:flex-row items-center justify-between p-4 space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={handlePlayPause} disabled={!audioDataUri || isRecording || isPlaybackFinished || isPlaying} className="hover:bg-accent/50 rounded-full">
            {isPlaying ? <PauseCircle className="h-8 w-8 text-primary animate-pulse" /> : <PlayCircle className="h-8 w-8 text-primary" />}
          </Button>
          <div className="w-48 sm:w-64">
            <div className="h-2 bg-muted rounded-full">
              <div className="h-2 bg-primary rounded-full" style={{ width: `${progress}%`}}></div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {isPlaying ? "Listen carefully..." : isPlaybackFinished ? "Played" : "Click play to listen"}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
            <Button onClick={handleRecordToggle} size="icon" disabled={!audioDataUri || isPlaying || isAnalyzing} className={`transition-all duration-300 rounded-full ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                {isRecording ? <Square className="animate-pulse" /> : <Mic />}
            </Button>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{displayDuration > 0 ? `${displayDuration} seconds` : '...'}</span>
            </div>
        </div>
      </Card>
      <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
    </div>
  );
}

export default function ListeningPage() {
  const [readyPlayers, setReadyPlayers] = useState<boolean[]>(new Array(sentencesToGenerate.length).fill(false));

  useEffect(() => {
      const timers: NodeJS.Timeout[] = [];
      sentencesToGenerate.forEach((_, index) => {
          const timer = setTimeout(() => {
              setReadyPlayers(prev => {
                  const newReady = [...prev];
                  newReady[index] = true;
                  return newReady;
              });
          }, index * 25000); // 25 second delay between each generation to stay within 3 req/min
          timers.push(timer);
      });

      return () => {
          timers.forEach(clearTimeout);
      };
  }, []);

  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Auditory Comprehension</h1>
            <p className="text-muted-foreground mt-2">Listen to the AI-generated audio clips, record yourself repeating them, and get feedback.</p>
        </div>
        <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
      </header>
      <Separator />
      <div className="space-y-8 max-w-2xl mx-auto">
        {sentencesToGenerate.map((sentence, index) => (
          <AudioPlayer key={index} sentence={sentence} startGeneration={readyPlayers[index]} />
        ))}
      </div>
    </div>
  );
}
