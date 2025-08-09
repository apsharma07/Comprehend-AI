'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, RefreshCw, Loader, Wand2, BrainCircuit } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { generateSpeakingTopic } from "@/ai/flows/generate-speaking-topic";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { speechToText } from "@/ai/flows/speech-to-text";
import { useToast } from "@/hooks/use-toast";
import { FeedbackCard } from "@/components/feedback-card";

export default function SpeakingPage() {
    const [topic, setTopic] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [thinkingTimeLeft, setThinkingTimeLeft] = useState(30);
    const [timeLeft, setTimeLeft] = useState(60);
    const [isLoadingTopic, setIsLoadingTopic] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number, transcription: string } | null>(null);

    const { toast } = useToast();
    const thinkingTimerRef = useRef<NodeJS.Timeout | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const selectNewTopic = async () => {
        setIsLoadingTopic(true);
        setAnalysisResult(null);
        setIsThinking(false);
        setIsRecording(false);
        setThinkingTimeLeft(30);
        setTimeLeft(60);
        if(thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
        if(timerRef.current) clearInterval(timerRef.current);
        try {
            const seed = Math.random().toString();
            const result = await generateSpeakingTopic({ seed });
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
    };
    
    useEffect(() => {
        selectNewTopic();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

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
            mediaRecorderRef.current.onstop = analyzeResponse;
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
        } else if (!isThinking) {
            startThinkingTimer();
        }
    };

    const handleNewTopic = () => {
        if (!isRecording && !isAnalyzing && !isThinking) {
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
    
    useEffect(() => {
        return () => {
           if(timerRef.current) clearInterval(timerRef.current);
           if(thinkingTimerRef.current) clearInterval(thinkingTimerRef.current);
        }
    }, []);

    const getButtonState = () => {
        if (isThinking) return { text: 'Thinking...', icon: BrainCircuit, disabled: true };
        if (isRecording) return { text: 'Stop', icon: Square, disabled: isAnalyzing };
        return { text: 'Start', icon: Mic, disabled: isLoadingTopic || isAnalyzing };
    }
    
    const buttonState = getButtonState();

    return (
        <div className="w-full space-y-4">
            <header className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Speaking Test</h1>
                <Wand2 className="h-6 w-6 text-primary" />
            </header>
            <Separator />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Your Topic</CardTitle>
                        <CardDescription>You have 30 seconds to think and 60 seconds to speak.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 bg-muted rounded-lg min-h-[100px] flex items-center justify-center">
                            {isLoadingTopic ? <Loader className="animate-spin" /> : <p className="text-lg text-center">{topic}</p>}
                        </div>
                        <div className="flex items-center justify-center space-x-4">
                            <Button onClick={handleRecordToggle} size="lg" disabled={buttonState.disabled}>
                                <buttonState.icon className="mr-2 h-4 w-4" />
                                {buttonState.text}
                            </Button>
                            <Button onClick={handleNewTopic} disabled={isRecording || isAnalyzing || isThinking}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                New Topic
                            </Button>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-mono">
                                {isThinking ? `Thinking: 00:${thinkingTimeLeft.toString().padStart(2, '0')}` : `Time left: 00:${timeLeft.toString().padStart(2, '0')}`}
                            </p>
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
