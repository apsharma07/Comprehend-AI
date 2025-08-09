'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, PauseCircle, Clock } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect } from "react";

const audioClips = [
  { id: 1, duration: 4 },
  { id: 2, duration: 6 },
  { id: 3, duration: 5 },
  { id: 4, duration: 7 },
  { id: 5, duration: 10 },
];

function AudioPlayer({ duration }: { duration: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval!);
            setIsPlaying(false);
            return 100;
          }
          return prev + (100 / (duration * 10)); // update every 100ms
        });
      }, 100);
    } else {
        if(progress === 100) {
            setTimeout(() => setProgress(0), 500);
        }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, duration, progress]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setProgress(0);
      setIsPlaying(true);
    }
  };

  return (
    <Card className="flex flex-col sm:flex-row items-center justify-between p-4 space-y-4 sm:space-y-0 sm:space-x-4">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={handlePlayPause} className="hover:bg-accent/50 rounded-full">
          {isPlaying ? <PauseCircle className="h-8 w-8 text-primary animate-pulse" /> : <PlayCircle className="h-8 w-8 text-primary" />}
        </Button>
        <div className="w-48 sm:w-64">
          <div className="h-2 bg-muted rounded-full">
            <div className="h-2 bg-primary rounded-full" style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}></div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {isPlaying ? "Listen carefully..." : "Click play to listen"}
          </p>
        </div>
      </div>
      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>{duration} seconds</span>
      </div>
    </Card>
  );
}

export default function ListeningPage() {
  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight">Auditory Comprehension</h1>
        <p className="text-muted-foreground mt-2">Listen to the audio clips and try to comprehend the words.</p>
      </header>
      <Separator />
      <div className="space-y-4 max-w-2xl mx-auto">
        {audioClips.map((clip) => (
          <AudioPlayer key={clip.id} duration={clip.duration} />
        ))}
      </div>
    </div>
  );
}
