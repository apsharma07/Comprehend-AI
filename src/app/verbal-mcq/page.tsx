
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Loader, Wand2, Timer, CheckCircle, XCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateVerbalMcq } from '@/ai/flows/generate-verbal-mcq';
import { useToast } from '@/hooks/use-toast';
import type { McqItem } from '@/ai/types/mcq-item';

interface UserAnswer {
    question: string;
    selectedOption: string;
    correctAnswer: string;
    isCorrect: boolean;
}

export default function VerbalMcqPage() {
    const [mcqData, setMcqData] = useState<McqItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
    const [showResult, setShowResult] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    
    const { toast } = useToast();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const loadQuestions = useCallback(async () => {
        setIsLoading(true);
        setShowResult(false);
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setUserAnswers([]);
        setTimeLeft(60);
        if(timerRef.current) clearInterval(timerRef.current);
        try {
            const seed = Math.random().toString();
            const result = await generateVerbalMcq({ seed });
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

    const handleNextQuestion = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        
        const currentQuestion = mcqData[currentQuestionIndex];
        const isCorrect = selectedOption === currentQuestion.answer;
        
        setUserAnswers(prev => [...prev, {
            question: currentQuestion.question,
            selectedOption: selectedOption || 'Not Answered',
            correctAnswer: currentQuestion.answer,
            isCorrect,
        }]);

        setSelectedOption(null);

        if (currentQuestionIndex < mcqData.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setTimeLeft(60);
        } else {
            setShowResult(true);
        }
    }, [currentQuestionIndex, mcqData, selectedOption]);
    
    useEffect(() => {
        loadQuestions();
    }, [loadQuestions]);

    useEffect(() => {
        if(!isLoading && !showResult && mcqData.length > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        if(timerRef.current) clearInterval(timerRef.current);
                        handleNextQuestion();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if(timerRef.current) clearInterval(timerRef.current);
        };
    }, [isLoading, showResult, currentQuestionIndex, handleNextQuestion, mcqData.length]);


    if (isLoading) {
        return (
            <div className="w-full space-y-4 text-center">
                 <header className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Verbal MCQs</h1>
                    <Wand2 className="h-6 w-6 text-primary" />
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4">Generating new questions...</p>
                </div>
            </div>
        );
    }
    
    if (mcqData.length === 0 && !isLoading) {
        return (
             <div className="w-full space-y-4 text-center">
                 <header className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Verbal MCQs</h1>
                </header>
                <Separator />
                <div className="flex flex-col items-center justify-center h-64">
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
                        <p className="text-4xl font-bold">{score} / {mcqData.length}</p>
                        <Progress value={(score / mcqData.length) * 100} className="mt-4" />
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
                    <Button onClick={loadQuestions}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        New Questions
                    </Button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="w-full space-y-4">
            <header className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Verbal MCQs</h1>
                <Wand2 className="h-6 w-6 text-primary" />
            </header>
            <Separator />
            <div className="grid grid-cols-1 gap-8">
              <Card className="max-w-2xl mx-auto w-full">
                  <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>Question {currentQuestionIndex + 1} of {mcqData.length}</CardTitle>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Timer className="h-5 w-5" />
                                <span>00:{timeLeft.toString().padStart(2, '0')}</span>
                            </div>
                        </div>
                      <Progress value={((currentQuestionIndex) / mcqData.length) * 100} className="mt-2" />
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <p className="font-semibold">{currentQuestion?.question}</p>
                      <RadioGroup value={selectedOption ?? ""} onValueChange={setSelectedOption}>
                          {currentQuestion?.options.map((option, index) => (
                              <div key={index} className="flex items-center space-x-2">
                                  <RadioGroupItem value={option} id={`option-${index}`} />
                                  <Label htmlFor={`option-${index}`}>{option}</Label>
                              </div>
                          ))}
                      </RadioGroup>
                  </CardContent>
                  <CardFooter className="flex justify-between items-center">
                        <p className="text-sm text-muted-foreground">{mcqData.length - currentQuestionIndex - 1} questions remaining</p>
                        <Button onClick={handleNextQuestion} disabled={!selectedOption}>
                            {currentQuestionIndex === mcqData.length - 1 ? 'Finish' : 'Next'}
                        </Button>
                    </CardFooter>
              </Card>
            </div>
        </div>
    );
}
