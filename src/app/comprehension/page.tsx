
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Loader, Wand2, PlayCircle, PauseCircle, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateComprehensionExercise } from '@/ai/flows/generate-comprehension-exercise';
import { useToast } from '@/hooks/use-toast';
import type { McqItem } from '@/ai/types/mcq-item';

const topics = [
    "The History of Ancient Rome",
    "The Science of Climate Change",
    "The Life Cycle of a Butterfly",
    "The Innovations of Leonardo da Vinci",
    "The Basics of a Healthy Diet",
    "The Exploration of Mars",
    "The Impact of the Printing Press",
    "The Wonders of the Amazon Rainforest",
    "The Story of the Eiffel Tower",
    "The Principles of Animation",
];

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
    const [isPaused, setIsPaused] = useState(false);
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
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel();
            }
        }
        setIsSpeaking(false);
        setIsPaused(false);
        try {
            const randomTopic = topics[Math.floor(Math.random() * topics.length)];
            const result = await generateComprehensionExercise({ topic: randomTopic });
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
    }, [loadExercise]);
    
    useEffect(() => {
        if (!exercise?.passage || typeof window === 'undefined' || !window.speechSynthesis) {
            return;
        }
    
        const utterance = new SpeechSynthesisUtterance(exercise.passage);
        utterance.onstart = () => {
            setIsSpeaking(true);
            setIsPaused(false);
        };
        utterance.onend = () => {
            setIsSpeaking(false);
            setIsPaused(false);
            utteranceRef.current = null;
        };
        utterance.onpause = () => {
            setIsSpeaking(false);
            setIsPaused(true);
        };
        utterance.onresume = () => {
            setIsSpeaking(true);
            setIsPaused(false);
        };
        utteranceRef.current = utterance;
    
        return () => {
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel();
            }
        };
    }, [exercise?.passage]);


    const handlePlayPause = () => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        if (isSpeaking) {
            speechSynthesis.pause();
        } else if (isPaused) {
            speechSynthesis.resume();
        } else {
             if (utteranceRef.current) {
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
            <div className="w-full space-y-4">
                <header className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Comprehension</h1>
                    <Wand2 className="h-6 w-6 text-primary" />
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4">Generating new exercise...</p>
                </div>
            </div>
        );
    }
    
    const score = userAnswers.filter(a => a.isCorrect).length;

    if (showResult) {
        return (
             <div className="w-full max-w-2xl mx-auto space-y-6">
                <header className="text-center">
                    <h1 className="text-3xl font-bold">Quiz Complete!</h1>
                </header>
                <Card>
                    <CardHeader>
                        <CardTitle>Final Score</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="text-4xl font-bold">{score} / {exercise?.mcqs.length}</p>
                        <Progress value={(score / (exercise?.mcqs.length || 1)) * 100} className="mt-4" />
                    </CardContent>
                </Card>
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-center">Review Your Answers</h2>
                    {userAnswers.map((answer, index) => (
                        <Card key={index}>
                            <CardContent className="p-4">
                                <p className="font-semibold">{index + 1}. {answer.question}</p>
                                <p className={`flex items-center gap-2 ${answer.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                    {answer.isCorrect ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                    Your answer: {answer.selectedOption}
                                </p>
                                {!answer.isCorrect && (
                                    <p>Correct answer: {answer.correctAnswer}</p>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
                <div className="text-center">
                    <Button onClick={loadExercise}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        New Exercise
                    </Button>
                </div>
            </div>
        );
    }

    const getPlaybackStatus = () => {
        if (isSpeaking) return "Playing...";
        if (isPaused) return "Paused";
        return "Ready";
    }

    return (
        <div className="w-full space-y-4">
            <header className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Comprehension</h1>
                <p>
                    {view === 'passage' ? 'Listen to the passage' : `Question ${currentQuestionIndex + 1} of ${exercise?.mcqs.length}`}
                </p>
                <Wand2 className="h-6 w-6 text-primary" />
            </header>
            <Separator />
            <div className="max-w-2xl mx-auto">
            {view === 'passage' ? (
                <Card>
                    <CardHeader>
                        <CardTitle>Listen to the Passage</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center p-6">
                         <Button onClick={handlePlayPause} variant="outline" size="icon" className="rounded-full h-16 w-16">
                            {isSpeaking ? <PauseCircle className="h-8 w-8" /> : <PlayCircle className="h-8 w-8" />}
                        </Button>
                         <p className="text-sm text-muted-foreground mt-2">
                            {getPlaybackStatus()}
                        </p>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={() => setView('questions')}>
                            Start Questions
                        </Button>
                    </CardFooter>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Question {currentQuestionIndex + 1}</CardTitle>
                        <Progress value={((currentQuestionIndex) / (exercise?.mcqs.length || 1)) * 100} className="mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="font-semibold">{exercise?.mcqs[currentQuestionIndex]?.question}</p>
                        <RadioGroup value={selectedOption ?? ""} onValueChange={setSelectedOption}>
                          {exercise?.mcqs[currentQuestionIndex]?.options.map((option, index) => (
                              <div key={index} className="flex items-center space-x-2">
                                  <RadioGroupItem value={option} id={`option-${index}`} />
                                  <Label htmlFor={`option-${index}`}>{option}</Label>
                              </div>
                          ))}
                      </RadioGroup>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <Button onClick={handleNext} disabled={!selectedOption}>
                           {currentQuestionIndex === (exercise?.mcqs.length ?? 0) - 1 ? 'Finish' : 'Next'}
                        </Button>
                    </CardFooter>
                </Card>
            )}
            </div>
        </div>
    );
}
