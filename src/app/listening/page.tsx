'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, PauseCircle, Clock, Loader, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useRef } from "react";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { useToast } from "@/hooks/use-toast";

const sentencesToGenerate = [
  "The quick brown fox jumps over the lazy dog.",
  "A journey of a thousand miles begins with a single step.",
  "To be or not to be, that is the question.",
  "All that glitters is not gold.",
  "The early bird catches the worm.",
];

interface AudioPlayerProps {
  sentence: string;
}

function AudioPlayer({ sentence }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const generateAudio = async () => {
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
  }, [sentence, toast]);

  useEffect(() => {
    if (audioDataUri && !audioRef.current) {
        const audio = new Audio(audioDataUri);
        audioRef.current = audio;
        audio.onloadedmetadata = () => {
          setDuration(audio.duration);
        };
        audio.ontimeupdate = () => {
          setProgress((audio.currentTime / audio.duration) * 100);
        };
        audio.onended = () => {
          setIsPlaying(false);
          setProgress(0);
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
  
  const displayDuration = Math.round(duration);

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
    <Card className="flex flex-col sm:flex-row items-center justify-between p-4 space-y-4 sm:space-y-0 sm:space-x-4">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={handlePlayPause} disabled={!audioDataUri} className="hover:bg-accent/50 rounded-full">
          {isPlaying ? <PauseCircle className="h-8 w-8 text-primary animate-pulse" /> : <PlayCircle className="h-8 w-8 text-primary" />}
        </Button>
        <div className="w-48 sm:w-64">
          <div className="h-2 bg-muted rounded-full">
            <div className="h-2 bg-primary rounded-full" style={{ width: `${progress}%`}}></div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isPlaying ? "Listen carefully..." : "Click play to listen"}
          </p>
        </div>
      </div>
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>{displayDuration > 0 ? `${displayDuration} seconds` : '...'}</span>
      </div>
    </Card>
  );
}

export default function ListeningPage() {
  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header className="flex justify-between items-center">
        <div>
            <h1 className="text-4xl font-bold font-headline tracking-tight">Auditory Comprehension</h1>
            <p className="text-muted-foreground mt-2">Listen to the AI-generated audio clips and try to comprehend the words.</p>
        </div>
        <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
      </header>
      <Separator />
      <div className="space-y-4 max-w-2xl mx-auto">
        {sentencesToGenerate.map((sentence, index) => (
          <AudioPlayer key={index} sentence={sentence} />
        ))}
      </div>
    </div>
  );
}
