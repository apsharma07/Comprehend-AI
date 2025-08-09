'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Loader, Wand2, Timer, CheckCircle, XCircle, PlayCircle, PauseCircle, Volume2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateComprehensionExercise } from '@/ai/flows/generate-comprehension-exercise';
import { useToast } from '@/hooks/use-toast';
import type { McqItem } from '@/ai/types/mcq-item';

interface UserAnswer {
    question: string;
    selectedOption: string;
    correctAnswer: string;
    isCorrect: boolean;
}

export default function ComprehensionPage() {
    const [exercise, setExercise] = useState<{ passage: string; mcqs: McqItem[] } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
    const [showResult, setShowResult] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [view, setView] = useState<'passage' | 'questions'>('passage');

    const { toast } = useToast();
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

    const loadExercise = useCallback(async () => {
        setIsLoading(true);
        setShowResult(false);
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setUserAnswers([]);
        setView('passage');
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
        try {
            const result = await generateComprehensionExercise();
            setExercise(result);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error",
                description: "Failed to load a new exercise. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);
    
    useEffect(() => {
        loadExercise();
        return () => {
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel();
            }
        };
    }, [loadExercise]);
    
    useEffect(() => {
        if (!exercise?.passage) return;
    
        const utterance = new SpeechSynthesisUtterance(exercise.passage);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onpause = () => setIsSpeaking(false);
        utterance.onresume = () => setIsSpeaking(true);
        utteranceRef.current = utterance;
    
    }, [exercise?.passage]);


    const handlePlayPause = () => {
        if (!utteranceRef.current) return;
        if (isSpeaking) {
            speechSynthesis.pause();
        } else {
            if(speechSynthesis.paused) {
                speechSynthesis.resume();
            } else {
                speechSynthesis.speak(utteranceRef.current);
            }
        }
    };
    
    const handleNext = () => {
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
    };

    if (isLoading) {
        return (
            <div className="w-full space-y-8 animate-in fade-in-50 text-center">
                 <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-bold font-headline tracking-tight">Comprehension</h1>
                        <p className="text-muted-foreground mt-2">Listen to a passage and answer questions.</p>
                    </div>
                    <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Generating new exercise with AI...</p>
                </div>
            </div>
        );
    }
    
    const score = userAnswers.filter(a => a.isCorrect).length;

    if (showResult) {
        return (
             <div className="w-full max-w-3xl mx-auto space-y-8 animate-in fade-in-50">
                <header className="text-center">
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Quiz Complete!</h1>
                    <p className="text-muted-foreground mt-2">Here's how you did on the comprehension quiz.</p>
                </header>
                <Card>
                    <CardHeader>
                        <CardTitle className="text-center">Final Score</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 space-y-4 text-center">
                        <p className="text-5xl font-bold text-primary">{score} / {exercise?.mcqs.length}</p>
                        <div className="flex justify-center pt-4">
                            <Progress value={(score / (exercise?.mcqs.length || 1)) * 100} className="w-3/4" />
                        </div>
                    </CardContent>
                </Card>
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold font-headline text-center">Review Your Answers</h2>
                    {userAnswers.map((answer, index) => (
                        <Card key={index}>
                            <CardContent className="p-4 space-y-2">
                                <p className="font-medium">{index + 1}. {answer.question}</p>
                                <p className={`flex items-center gap-2 text-sm ${answer.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                    {answer.isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                    Your answer: <span className="italic">{answer.selectedOption}</span>
                                </p>
                                {!answer.isCorrect && (
                                    <p className="text-sm text-muted-foreground">Correct answer: <span className="italic">{answer.correctAnswer}</span></p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <div className="text-center">
                    <Button onClick={loadExercise} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        New Exercise
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Comprehension</h1>
                    <p className="text-muted-foreground mt-2">
                        {view === 'passage' ? 'Listen to the passage, then answer the questions.' : `Question ${currentQuestionIndex + 1} of ${exercise?.mcqs.length}`}
                    </p>
                </div>
                <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
            </header>
            <Separator />
            <div className="max-w-3xl mx-auto w-full">
            {view === 'passage' ? (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Reading Passage</CardTitle>
                        <CardDescription>Click the play button to have the passage read to you.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="p-4 bg-muted/50 rounded-md prose prose-sm max-w-none">
                            <p>{exercise?.passage}</p>
                        </div>
                        <div className="flex items-center gap-4">
                             <Button onClick={handlePlayPause} variant="outline" size="icon" className="rounded-full h-12 w-12">
                                {isSpeaking ? <PauseCircle className="h-6 w-6 text-primary" /> : <PlayCircle className="h-6 w-6 text-primary" />}
                            </Button>
                            <div className="text-sm text-muted-foreground">
                                {isSpeaking ? "Playing audio..." : "Ready to play"}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={() => setView('questions')} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                            Start Questions
                        </Button>
                    </CardFooter>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Question {currentQuestionIndex + 1}</CardTitle>
                        <Progress value={((currentQuestionIndex) / (exercise?.mcqs.length || 1)) * 100} className="mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-6 p-6">
                        <p className="text-lg font-medium">{exercise?.mcqs[currentQuestionIndex]?.question}</p>
                        <RadioGroup value={selectedOption ?? ""} onValueChange={setSelectedOption}>
                          {exercise?.mcqs[currentQuestionIndex]?.options.map((option, index) => (
                              <Label key={index} htmlFor={`option-${index}`} className="flex items-center space-x-3 p-3 rounded-lg border-2 transition-all cursor-pointer border-border hover:border-primary">
                                  <RadioGroupItem value={option} id={`option-${index}`} />
                                  <span className="flex-1 text-base">{option}</span>
                              </Label>
                          ))}
                      </RadioGroup>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={handleNext} size="lg" disabled={!selectedOption} className="bg-primary text-primary-foreground hover:bg-primary/90">
                           {currentQuestionIndex === (exercise?.mcqs.length ?? 0) - 1 ? 'Finish Quiz' : 'Next Question'}
                        </Button>
                    </CardFooter>
                </Card>
            )}
            </div>
        </div>
    );
}
