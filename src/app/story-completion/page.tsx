'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Loader, Wand2, RefreshCw, Mic, Square, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { generateStoryStarter } from '@/ai/flows/generate-story-starter';
import { analyzeStory } from '@/ai/flows/analyze-story';
import { speechToText } from '@/ai/flows/speech-to-text';
import { useToast } from "@/hooks/use-toast";
import { FeedbackCard } from '@/components/feedback-card';

export default function StoryCompletionPage() {
  const [starter, setStarter] = useState('');
  const [isLoadingStarter, setIsLoadingStarter] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number; transcription: string; } | null>(null);
  const [thinkingTimeLeft, setThinkingTimeLeft] = useState(30);
  const [timeLeft, setTimeLeft] = useState(60);
  const { toast } = useToast();

  const thinkingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const getNewStarter = useCallback(async () => {
    setIsLoadingStarter(true);
    setAnalysisResult(null);
    setIsThinking(false);
    setIsRecording(false);
    setThinkingTimeLeft(30);
    setTimeLeft(60);
    if(thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
    if(timerRef.current) clearInterval(timerRef.current);
    try {
      const result = await generateStoryStarter();
      setStarter(result.sentence);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to generate a story starter. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingStarter(false);
    }
  }, [toast]);

  useEffect(() => {
    getNewStarter();
  }, [getNewStarter]);

  const stopTimer = useCallback(() => {
    if(timerRef.current) clearInterval(timerRef.current);
  }, []);
  
  const stopThinkingTimer = useCallback(() => {
    if(thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
  }, []);

  const startRecording = async () => {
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
      mediaRecorderRef.current.onstop = handleAnalyze;
      mediaRecorderRef.current.start();
      setIsRecording(true);
      startTimer();
    } catch (err) {
      toast({ title: "Error", description: "Please allow microphone access to record audio.", variant: "destructive" });
    }
  }

  const startThinkingTimer = () => {
    setIsThinking(true);
    setThinkingTimeLeft(30);
    thinkingTimerRef.current = setInterval(() => {
      setThinkingTimeLeft(prev => {
        if (prev <= 1) {
          stopThinkingTimer();
          setIsThinking(false);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  const startTimer = () => {
    setTimeLeft(60);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if(prev <= 1) {
          stopTimer();
          handleRecordToggle();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  useEffect(() => {
    return () => {
       if(timerRef.current) clearInterval(timerRef.current);
       if(thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
    }
  }, []);

  const handleRecordToggle = async () => {
    if (isRecording) {
      stopTimer();
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else if (!isThinking) {
      startThinkingTimer();
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        try {
            const { transcription } = await speechToText({ audioDataUri: base64Audio });
            const result = await analyzeStory({ starter, userStory: transcription });
            setAnalysisResult({ ...result, transcription });
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to analyze the story. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
        }
    };
  };

  const getButtonState = () => {
    if (isThinking) return { text: 'Thinking...', icon: BrainCircuit, disabled: true };
    if (isRecording) return { text: 'Stop', icon: Square, disabled: isAnalyzing };
    return { text: 'Start', icon: Mic, disabled: isLoadingStarter || isAnalyzing };
  }
  
  const buttonState = getButtonState();

  return (
      <div className="w-full space-y-4">
        <header className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Story Completion</h1>
          <Wand2 className="h-6 w-6 text-primary" />
        </header>
        <Separator />
        <p>The AI has generated a starting sentence. Take 30 seconds to think, then complete the story in one minute by speaking!</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Your Story Starter</CardTitle>
                    <CardDescription>Use this sentence to begin your creative story.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="p-4 bg-muted rounded-lg min-h-[80px] flex items-center justify-center">
                      {isLoadingStarter ? <Loader className="animate-spin" /> : <p className="text-lg italic">"{starter}"</p>}
                  </div>
                   <div className="flex items-center justify-center space-x-4 mt-4">
                      <Button onClick={handleRecordToggle} size="lg" disabled={buttonState.disabled}>
                          <buttonState.icon className="mr-2 h-4 w-4" />
                          {buttonState.text}
                      </Button>
                  </div>
                  <div className="text-center mt-2">
                      <p className="text-lg font-mono">
                        {isThinking ? `Thinking: 00:${thinkingTimeLeft.toString().padStart(2, '0')}` : `Time left: 00:${timeLeft.toString().padStart(2, '0')}`}
                      </p>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <Button type="button" variant="ghost" onClick={getNewStarter} disabled={isRecording || isAnalyzing || isThinking}>
                      <RefreshCw className="mr-2 h-4 w-4" /> New Starter
                    </Button>
                </CardFooter>
            </Card>

            <FeedbackCard
              isAnalyzing={isAnalyzing}
              analysisResult={analysisResult}
              showTranscription={true}
            />
        </div>
      </div>
  );
}
