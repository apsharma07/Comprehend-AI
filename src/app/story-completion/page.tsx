'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { BotMessageSquare, Loader, Wand2, RefreshCw, Send, BookCheck, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { generateStoryStarter } from '@/ai/flows/generate-story-starter';
import { analyzeStory } from '@/ai/flows/analyze-story';
import { useToast } from "@/hooks/use-toast";
import { FeedbackCard } from '@/components/feedback-card';

export default function StoryCompletionPage() {
  const [starter, setStarter] = useState('');
  const [userStory, setUserStory] = useState('');
  const [isLoadingStarter, setIsLoadingStarter] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number; } | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isWriting, setIsWriting] = useState(false);
  const { toast } = useToast();

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const getNewStarter = useCallback(async () => {
    setIsLoadingStarter(true);
    setAnalysisResult(null);
    setUserStory('');
    setIsWriting(false);
    setTimeLeft(60);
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
    setIsWriting(false);
  }, []);

  const startTimer = () => {
    if(isWriting) return;
    setIsWriting(true);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if(prev <= 1) {
          stopTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  useEffect(() => {
    return () => {
       if(timerRef.current) clearInterval(timerRef.current);
    }
  }, []);

  const handleAnalyze = async () => {
    if (!userStory) {
      toast({ title: 'Please write a story first.', variant: 'destructive' });
      return;
    }
    stopTimer();
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeStory({ starter, userStory });
      setAnalysisResult(result);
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

  return (
      <div className="w-full space-y-8 animate-in fade-in-50">
        <header>
          <h1 className="text-4xl font-bold font-headline tracking-tight">Story Completion</h1>
          <p className="text-muted-foreground mt-2">The AI has generated a starting sentence. Complete the story in one minute!</p>
        </header>
        <Separator />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Your Story Starter</CardTitle>
                    <CardDescription>Use this sentence to begin your creative writing.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg min-h-[80px] flex items-center justify-center text-center">
                      {isLoadingStarter ? <Loader className="animate-spin" /> : <p className="text-base font-medium italic">"{starter}"</p>}
                  </div>
                  <div className="relative">
                      <Textarea
                          placeholder="Start writing your story here..."
                          className="resize-none h-48"
                          value={userStory}
                          onChange={(e) => {
                            startTimer();
                            setUserStory(e.target.value);
                          }}
                          disabled={timeLeft === 0 || isAnalyzing}
                      />
                      <div className="absolute bottom-2 right-2 text-sm font-mono font-semibold p-1 bg-background/80 rounded-md">
                        <Timer className="inline-block mr-1 h-4 w-4" />
                        {`00:${timeLeft.toString().padStart(2, '0')}`}
                      </div>
                  </div>
                  <div className="h-2 relative w-full bg-muted rounded-full overflow-hidden">
                      <div className="absolute top-0 left-0 h-full bg-primary transition-all duration-1000 linear" style={{ width: `${(60-timeLeft)/60*100}%` }}></div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button type="button" variant="ghost" onClick={getNewStarter} disabled={isAnalyzing}>
                      <RefreshCw className="mr-2 h-4 w-4" /> New Starter
                    </Button>
                    <Button onClick={handleAnalyze} disabled={isAnalyzing || !userStory || timeLeft === 0}>
                        {isAnalyzing ? (
                            <>
                                <Loader className="mr-2 h-4 w-4 animate-spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <BookCheck className="mr-2 h-4 w-4" />
                                Analyze My Story
                            </>
                        )}
                    </Button>
                </CardFooter>
            </Card>

            <FeedbackCard
              isAnalyzing={isAnalyzing}
              analysisResult={analysisResult}
            />
        </div>
      </div>
  );
}
