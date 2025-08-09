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
    if (isThinking) return { text: 'Thinking...', icon: BrainCircuit, disabled: true, className: 'bg-yellow-500 hover:bg-yellow-500/90' };
    if (isRecording) return { text: 'Stop', icon: Square, disabled: isAnalyzing, className: 'bg-destructive hover:bg-destructive/90' };
    return { text: 'Start', icon: Mic, disabled: isLoadingStarter || isAnalyzing, className: 'bg-primary text-primary-foreground hover:bg-primary/90' };
  }
  
  const buttonState = getButtonState();

  return (
      <div className="w-full space-y-8 animate-in fade-in-50">
        <header>
          <h1 className="text-4xl font-bold font-headline tracking-tight">Story Completion</h1>
          <p className="text-muted-foreground mt-2">The AI has generated a starting sentence. Take 30 seconds to think, then complete the story in one minute by speaking!</p>
        </header>
        <Separator />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Your Story Starter</CardTitle>
                    <CardDescription>Use this sentence to begin your creative story.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-center">
                  <div className="p-4 bg-muted rounded-lg min-h-[80px] flex items-center justify-center">
                      {isLoadingStarter ? <Loader className="animate-spin" /> : <p className="text-base font-medium italic">"{starter}"</p>}
                  </div>
                   <div className="flex flex-col items-center justify-center gap-4">
                      <div className="flex items-center gap-4">
                          <Button onClick={handleRecordToggle} size="lg" disabled={buttonState.disabled} className={`w-36 transition-all duration-300 ${buttonState.className}`}>
                              <buttonState.icon className={`mr-2 h-4 w-4 ${isThinking || isRecording ? 'animate-pulse' : ''}`} />
                              {buttonState.text}
                          </Button>
                          <div className="text-2xl font-mono font-bold w-16 text-center">
                            {isThinking ? `00:${thinkingTimeLeft.toString().padStart(2, '0')}` : `00:${timeLeft.toString().padStart(2, '0')}`}
                          </div>
                      </div>
                  </div>
                  <div className="h-10 mt-4 relative w-full bg-muted rounded-full overflow-hidden">
                      <div className={`absolute top-0 left-0 h-full bg-primary transition-all duration-1000 linear ${isRecording || isThinking ? 'animate-pulse' : ''}`} style={{ width: isRecording ? `${(60-timeLeft)/60*100}%` : isThinking ? `${(30-thinkingTimeLeft)/30*100}%` : '0%' }}></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                          <p className="text-sm font-semibold text-muted-foreground">
                            {isThinking ? "Get ready..." : isRecording ? "Recording story..." : "Ready to record"}
                          </p>
                      </div>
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
