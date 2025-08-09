
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Loader, Wand2, Mic, Square, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateComprehensionExercise } from '@/ai/flows/generate-comprehension-exercise';
import { useToast } from '@/hooks/use-toast';
import type { McqItem } from '@/ai/types/mcq-item';
import { FeedbackCard } from '@/components/feedback-card';
import { speechToText } from '@/ai/flows/speech-to-text';
import { analyzeSpeech } from '@/ai/flows/analyze-speech';

interface UserAnswer {
    question: string;
    selectedOption: string;
    correctAnswer: string;
    isCorrect: boolean;
}

export default function ComprehensionPage() {
    const [exercise, setExercise] = useState<{ passage: string; mcqs: McqItem[] } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRecording, setIsRecording] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
    const [isSpeakingDone, setIsSpeakingDone] = useState(false);
    
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
    const [showResult, setShowResult] = useState(false);
    
    const { toast } = useToast();
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const loadExercise = useCallback(async () => {
        setIsLoading(true);
        setExercise(null);
        setIsRecording(false);
        setIsAnalyzing(false);
        setAnalysisResult(null);
        setIsSpeakingDone(false);
        setShowResult(false);
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setUserAnswers([]);

        try {
            const result = await generateComprehensionExercise();
            setExercise(result);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to load exercise. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        loadExercise();
    }, [loadExercise]);

    const handleRecordToggle = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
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
                mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
                mediaRecorderRef.current.onstop = () => {
                    setIsRecording(false);
                    handleTranscription();
                };
                mediaRecorderRef.current.start();
                setIsRecording(true);
            } catch (err) {
                toast({ title: "Error", description: "Please allow microphone access.", variant: "destructive" });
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
                const result = await analyzeSpeech({ topic: `Read the provided passage.`, transcription });
                setAnalysisResult(result);
            } catch(error) {
                console.error(error);
                toast({ title: "Error", description: "Failed to process your speech.", variant: "destructive" });
            } finally {
                setIsAnalyzing(false);
                setIsSpeakingDone(true);
            }
        };
    };

    const handleNextQuestion = useCallback(() => {
        if (!exercise) return;
        const currentQuestion = exercise.mcqs[currentQuestionIndex];
        const isCorrect = selectedOption === currentQuestion.answer;
        
        setUserAnswers(prev => [...prev, {
            question: currentQuestion.question,
            selectedOption: selectedOption || 'Not Answered',
            correctAnswer: currentQuestion.answer,
            isCorrect,
        }]);

        setSelectedOption(null);

        if (currentQuestionIndex < exercise.mcqs.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            setShowResult(true);
        }
    }, [currentQuestionIndex, exercise, selectedOption]);

    if (isLoading) {
        return (
            <div className="w-full flex items-center justify-center h-96">
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p>Generating a new comprehension exercise...</p>
                </div>
            </div>
        );
    }
    
    if (!exercise) {
        return (
            <div className="w-full text-center">
                 <p className="text-muted-foreground">Could not load exercise.</p>
                 <Button onClick={loadExercise} className="mt-4"><RefreshCw className="mr-2"/>Try Again</Button>
            </div>
        )
    }

    const score = userAnswers.filter(a => a.isCorrect).length;

    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Comprehension Test</h1>
                    <p className="text-muted-foreground mt-2">Read the passage, speak it out, and answer the questions.</p>
                </div>
                 <div className="flex items-center gap-4">
                    <Button onClick={loadExercise} variant="outline" disabled={isLoading || isRecording || isAnalyzing}>
                        <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} /> New Exercise
                    </Button>
                    <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
                </div>
            </header>
            <Separator />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Reading Passage</CardTitle>
                        <CardDescription>Read the passage below, then record yourself.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-base leading-relaxed bg-muted/50 p-4 rounded-lg">{exercise.passage}</p>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <Button onClick={handleRecordToggle} disabled={isAnalyzing || isSpeakingDone || isLoading} className={`w-48 ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                           {isRecording ? <><Square className="animate-pulse mr-2" />Stop Recording</> : <><Mic className="mr-2" />Record Reading</>}
                        </Button>
                        {isSpeakingDone && <p className="text-sm text-green-600 font-medium">Great! Now answer the questions.</p>}
                        <div className="w-full">
                           <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
                        </div>
                    </CardFooter>
                </Card>

                <div className={`transition-opacity duration-500 ${isSpeakingDone ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                   {showResult ? (
                       <Card>
                           <CardHeader className="text-center">
                               <CardTitle>Quiz Complete!</CardTitle>
                               <CardDescription>Here's how you did on the comprehension questions.</CardDescription>
                           </CardHeader>
                           <CardContent className="space-y-6">
                               <div className="text-center">
                                   <p className="text-5xl font-bold text-primary">{score} / {exercise.mcqs.length}</p>
                                   <Progress value={(score / exercise.mcqs.length) * 100} className="w-3/4 mx-auto mt-4" />
                               </div>
                               <div className="space-y-4 max-h-80 overflow-y-auto p-2">
                                   {userAnswers.map((answer, index) => (
                                       <Card key={index} className={`${answer.isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                                           <CardContent className="p-3 space-y-1">
                                               <p className="font-medium text-sm">{index + 1}. {answer.question}</p>
                                               <p className={`flex items-center gap-2 text-xs ${answer.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                                   {answer.isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                                   Your answer: <span className="italic">{answer.selectedOption}</span>
                                               </p>
                                               {!answer.isCorrect && (
                                                   <p className="text-xs text-muted-foreground">Correct answer: <span className="italic">{answer.correctAnswer}</span></p>
                                               )}
                                           </CardContent>
                                       </Card>
                                   ))}
                               </div>
                           </CardContent>
                           <CardFooter>
                               <Button onClick={loadExercise} className="w-full"><RefreshCw className="mr-2"/>Start New Exercise</Button>
                           </CardFooter>
                       </Card>
                   ) : (
                       <Card>
                           <CardHeader>
                               <CardTitle>Question {currentQuestionIndex + 1} of {exercise.mcqs.length}</CardTitle>
                               <Progress value={((currentQuestionIndex) / exercise.mcqs.length) * 100} className="mt-2" />
                           </CardHeader>
                           <CardContent className="space-y-4">
                               <p className="text-base font-medium">{exercise.mcqs[currentQuestionIndex]?.question}</p>
                               <RadioGroup value={selectedOption ?? ""} onValueChange={setSelectedOption}>
                                   {exercise.mcqs[currentQuestionIndex]?.options.map((option, index) => (
                                       <Label key={index} htmlFor={`option-${index}`} className="flex items-center space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer border-border hover:border-primary">
                                           <RadioGroupItem value={option} id={`option-${index}`} />
                                           <span className="flex-1 text-sm">{option}</span>
                                       </Label>
                                   ))}
                               </RadioGroup>
                           </CardContent>
                           <CardFooter>
                               <Button onClick={handleNextQuestion} disabled={!selectedOption} className="w-full">
                                   {currentQuestionIndex === exercise.mcqs.length - 1 ? 'Finish Quiz' : 'Next Question'}
                               </Button>
                           </CardFooter>
                       </Card>
                   )}
                </div>
            </div>
        </div>
    );
}
