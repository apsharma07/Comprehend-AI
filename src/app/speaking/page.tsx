'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, RefreshCw, Loader, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { generateSpeakingTopic } from "@/ai/flows/generate-speaking-topic";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { speechToText } from "@/ai/flows/speech-to-text";
import { useToast } from "@/hooks/use-toast";
import { FeedbackCard } from "@/components/feedback-card";

export default function SpeakingPage() {
    const [topic, setTopic] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [isLoadingTopic, setIsLoadingTopic] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number, transcription: string } | null>(null);

    const { toast } = useToast();
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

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
                    handleRecordToggle(); // Automatically stop recording
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleRecordToggle = async () => {
        if (isRecording) {
            stopTimer();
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
                mediaRecorderRef.current.onstop = analyzeResponse;
                mediaRecorderRef.current.start();
                setIsRecording(true);
                startTimer();
            } catch (err) {
                 toast({ title: "Error", description: "Please allow microphone access to record audio.", variant: "destructive" });
            }
        }
    };

    const handleNewTopic = () => {
        if (!isRecording && !isAnalyzing) {
            selectNewTopic();
        }
    };
    
    const analyzeResponse = async () => {
        setIsAnalyzing(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
            const base64Audio = reader.result as string;
            try {
                const { transcription } = await speechToText({ audioDataUri: base64Audio });
                const result = await analyzeSpeech({ topic: topic, transcription: transcription });
                setAnalysisResult({ ...result, transcription });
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
        };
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
                        <CardDescription>You have 60 seconds to speak on this topic.</CardDescription>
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

                 <FeedbackCard
                    isAnalyzing={isAnalyzing}
                    analysisResult={analysisResult}
                    showTranscription={true}
                 />
            </div>
        </div>
    );
}
