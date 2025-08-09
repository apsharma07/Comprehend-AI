'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, RefreshCw, Loader, Wand2, BotMessageSquare, BarChart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { generateSpeakingTopic } from "@/ai/flows/generate-speaking-topic";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

// Note: This component uses a mock recording and transcription for demonstration purposes.
// In a real application, you would integrate a speech-to-text API.
const MOCK_TRANSCRIPTION = "Umm, so my favorite holiday destination is probably the mountains. I really like, you know, the fresh air and the scenery. It's very peaceful. I enjoy hiking and just being in nature. It's a great escape from the city.";

export default function SpeakingPage() {
    const [topic, setTopic] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [isLoadingTopic, setIsLoadingTopic] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);

    const { toast } = useToast();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const selectNewTopic = useCallback(async () => {
        setIsLoadingTopic(true);
        setAnalysisResult(null);
        try {
            const result = await generateSpeakingTopic();
            setTopic(result.topic);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to generate a new topic. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoadingTopic(false);
        }
    }, [toast]);
    
    useEffect(() => {
        selectNewTopic();
    }, [selectNewTopic]);

    const stopTimer = () => {
        if(timerRef.current) clearInterval(timerRef.current);
    }
    
    const startTimer = () => {
        setTimeLeft(60);
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if(prev <= 1) {
                    stopTimer();
                    setIsRecording(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleRecordToggle = () => {
        if (isRecording) {
            stopTimer();
            setIsRecording(false);
            analyzeResponse();
        } else {
            setAnalysisResult(null);
            setIsRecording(true);
            startTimer();
        }
    };

    const handleNewTopic = () => {
        if (!isRecording && !isAnalyzing) {
            selectNewTopic();
        }
    };
    
    const analyzeResponse = async () => {
        setIsAnalyzing(true);
        try {
            const result = await analyzeSpeech({ topic: topic, transcription: MOCK_TRANSCRIPTION });
            setAnalysisResult(result);
        } catch(error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to analyze your response.",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
        }
    }

    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Speaking Test</h1>
                    <p className="text-muted-foreground mt-2">Speak on the AI-generated topic. Your response will be analyzed for feedback.</p>
                </div>
                <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
            </header>
            <Separator />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Your Topic</CardTitle>
                        <CardDescription>Click the new topic button if you want a different one.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6 text-center">
                        <div className="p-6 bg-muted rounded-lg min-h-[100px] flex items-center justify-center">
                            {isLoadingTopic ? <Loader className="animate-spin" /> : <p className="text-lg font-medium">{topic}</p>}
                        </div>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <div className="flex items-center gap-4">
                                <Button onClick={handleRecordToggle} size="lg" disabled={isLoadingTopic || isAnalyzing} className={`w-36 transition-all duration-300 ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                                    {isRecording ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                                    {isRecording ? 'Stop' : 'Record'}
                                </Button>
                                <div className="text-2xl font-mono font-bold w-16 text-center">{`00:${timeLeft.toString().padStart(2, '0')}`}</div>
                            </div>
                            <Button onClick={handleNewTopic} disabled={isRecording || isAnalyzing}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                New Topic
                            </Button>
                        </div>
                        <div className="h-10 mt-4 relative w-full bg-muted rounded-full overflow-hidden">
                            <div className={`absolute top-0 left-0 h-full bg-primary transition-all duration-1000 linear ${isRecording ? 'animate-pulse' : ''}`} style={{ width: isRecording ? `${(60-timeLeft)/60*100}%` : '0%' }}></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm font-semibold text-muted-foreground">{isRecording ? "Recording..." : "Ready to record"}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                 <Card className="min-h-[380px]">
                    <CardHeader>
                        <CardTitle className="font-headline flex items-center gap-2">
                           <BotMessageSquare /> AI Feedback
                        </CardTitle>
                        <CardDescription>Your speech analysis will appear here.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isAnalyzing ? (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                <Loader className="h-10 w-10 animate-spin text-primary" />
                                <p className="mt-4">Analyzing your response...</p>
                            </div>
                        ) : analysisResult ? (
                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-semibold flex items-center gap-2"><BarChart className="h-4 w-4" />Overall Score</h3>
                                    <div className="flex items-center gap-4 mt-2">
                                        <Progress value={analysisResult.score} className="w-full" />
                                        <span className="font-bold text-lg text-primary">{analysisResult.score}%</span>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold">Feedback</h3>
                                    <p className="text-sm text-muted-foreground mt-2 bg-muted/50 p-3 rounded-md">{analysisResult.feedback}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold">Mock Transcription</h3>
                                    <p className="text-sm text-muted-foreground mt-2 bg-muted/50 p-3 rounded-md italic">"{MOCK_TRANSCRIPTION}"</p>
                                </div>
                            </div>
                        ) : (
                             <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                <p>Complete a recording to see your feedback.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
