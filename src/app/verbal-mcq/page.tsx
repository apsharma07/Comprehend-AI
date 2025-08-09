'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, RefreshCw, Loader, Wand2, Mic, Square } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateVerbalMcq } from '@/ai/flows/generate-verbal-mcq';
import { useToast } from '@/hooks/use-toast';
import { speechToText } from '@/ai/flows/speech-to-text';
import { analyzeSpeech } from '@/ai/flows/analyze-speech';
import { FeedbackCard } from '@/components/feedback-card';
import type { McqItem } from '@/ai/types/mcq-item';

export default function VerbalMcqPage() {
    const [mcqData, setMcqData] = useState<McqItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [isAnswered, setIsAnswered] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    const { toast } = useToast();
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const loadQuestions = useCallback(async () => {
        setIsLoading(true);
        setShowResult(false);
        setCurrentQuestionIndex(0);
        setScore(0);
        setSelectedOption(null);
        setIsAnswered(false);
        setAnalysisResult(null);
        try {
            const result = await generateVerbalMcq();
            setMcqData(result.mcqs);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to load questions. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        loadQuestions();
    }, [loadQuestions]);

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
                const result = await analyzeSpeech({ topic: `State the answer for the question: "${currentQuestion.question}"`, transcription });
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

    if (isLoading) {
        return (
            <div className="w-full space-y-8 animate-in fade-in-50 text-center">
                 <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold font-headline tracking-tight">Verbal MCQs</h1>
                        <p className="text-muted-foreground mt-2">Test your vocabulary and verbal reasoning skills.</p>
                    </div>
                    <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Generating new questions with AI...</p>
                </div>
            </div>
        );
    }
    
    if (mcqData.length === 0) {
        return (
             <div className="w-full space-y-8 animate-in fade-in-50 text-center">
                 <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold font-headline tracking-tight">Verbal MCQs</h1>
                        <p className="text-muted-foreground mt-2">Test your vocabulary and verbal reasoning skills.</p>
                    </div>
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                    <p>Could not load questions.</p>
                    <Button onClick={loadQuestions} className="mt-4">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    const currentQuestion = mcqData[currentQuestionIndex];

    const handleNext = () => {
        if (isAnswered) {
             if (currentQuestionIndex < mcqData.length - 1) {
                setCurrentQuestionIndex(currentQuestionIndex + 1);
                setSelectedOption(null);
                setIsAnswered(false);
                setAnalysisResult(null);
            } else {
                setShowResult(true);
            }
        }
    };
    
    const handleSubmit = () => {
        if (selectedOption) {
            setIsAnswered(true);
            if (selectedOption === currentQuestion.answer) {
                setScore(score + 1);
            }
        }
    };

    if (showResult) {
        return (
            <div className="w-full max-w-2xl mx-auto text-center space-y-8 animate-in fade-in-50">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Quiz Complete!</h1>
                    <p className="text-muted-foreground mt-2">Here's how you did on the AI-generated quiz.</p>
                </header>
                <Card>
                    <CardContent className="p-8 space-y-4">
                        <p className="text-2xl font-semibold">Your Score:</p>
                        <p className="text-5xl font-bold text-primary">{score} / {mcqData.length}</p>
                        <div className="flex justify-center pt-4">
                            <Progress value={(score / mcqData.length) * 100} className="w-3/4" />
                        </div>
                    </CardContent>
                </Card>
                <Button onClick={loadQuestions} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Take Another Quiz
                </Button>
            </div>
        );
    }
    
    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Verbal MCQs</h1>
                    <p className="text-muted-foreground mt-2">Test your vocabulary and verbal reasoning skills. You can also record your answer.</p>
                </div>
                <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
            </header>
            <Separator />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <Card className="max-w-3xl mx-auto w-full">
                  <CardHeader>
                      <CardTitle className="font-headline">Question {currentQuestionIndex + 1} of {mcqData.length}</CardTitle>
                      <Progress value={((currentQuestionIndex) / mcqData.length) * 100} className="mt-2" />
                  </CardHeader>
                  <CardContent className="space-y-6 p-6">
                      <p className="text-lg font-medium">{currentQuestion.question}</p>
                      <RadioGroup value={selectedOption ?? ""} onValueChange={setSelectedOption} disabled={isAnswered}>
                          {currentQuestion.options.map((option, index) => {
                              const isCorrect = option === currentQuestion.answer;
                              const isSelected = option === selectedOption;
                              let stateClass = "border-border hover:border-primary";
                              if(isAnswered) {
                                  if (isCorrect) stateClass = "bg-accent/30 border-accent text-accent-foreground";
                                  else if (isSelected) stateClass = "bg-destructive/30 border-destructive text-destructive-foreground";
                              }
                              return (
                                  <Label key={index} htmlFor={`option-${index}`} className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer ${stateClass}`}>
                                      <RadioGroupItem value={option} id={`option-${index}`} />
                                      <span className="flex-1 text-base">
                                          {option}
                                      </span>
                                      {isAnswered && isCorrect && <CheckCircle className="h-5 w-5 text-green-500" />}
                                      {isAnswered && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-500" />}
                                  </Label>
                              );
                          })}
                      </RadioGroup>
                  </CardContent>
                  <CardFooter className="flex justify-between items-center pt-4">
                        <div className="flex items-center gap-2">
                            <Button onClick={handleRecordToggle} size="icon" disabled={isAnswered || isAnalyzing} className={`transition-all duration-300 rounded-full ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                                {isAnalyzing ? <Loader className="animate-spin" /> : isRecording ? <Square /> : <Mic />}
                            </Button>
                            <p className="text-sm text-muted-foreground">{isRecording ? "Recording answer..." : isAnalyzing ? "Analyzing..." : "Record your answer"}</p>
                        </div>
                        {isAnswered ? (
                            <Button onClick={handleNext} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {currentQuestionIndex === mcqData.length - 1 ? 'Finish Quiz' : 'Next Question'}
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} size="lg" disabled={!selectedOption} className="bg-primary text-primary-foreground hover:bg-primary/90">Submit Answer</Button>
                        )}
                    </CardFooter>
              </Card>
              <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
            </div>
        </div>
    );
}
