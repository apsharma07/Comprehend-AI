'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, RefreshCw, Loader, Wand2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { generateVerbalMcq } from '@/ai/flows/generate-verbal-mcq';
import { useToast } from '@/hooks/use-toast';
import type { McqItem } from '@/ai/types/mcq-item';

export default function VerbalMcqPage() {
    const [mcqData, setMcqData] = useState<McqItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [isAnswered, setIsAnswered] = useState(false);
    const [showResult, setShowResult] = useState(false);
    
    const { toast } = useToast();

    const loadQuestions = useCallback(async () => {
        setIsLoading(true);
        setShowResult(false);
        setCurrentQuestionIndex(0);
        setScore(0);
        setSelectedOption(null);
        setIsAnswered(false);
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
                    <p className="text-muted-foreground mt-2">Test your vocabulary and verbal reasoning skills.</p>
                </div>
                <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
            </header>
            <Separator />
            <div className="grid grid-cols-1 gap-8 items-start">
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
                  <CardFooter className="flex justify-end items-center pt-4">
                        {isAnswered ? (
                            <Button onClick={handleNext} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {currentQuestionIndex === mcqData.length - 1 ? 'Finish Quiz' : 'Next Question'}
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} size="lg" disabled={!selectedOption} className="bg-primary text-primary-foreground hover:bg-primary/90">Submit Answer</Button>
                        )}
                    </CardFooter>
              </Card>
            </div>
        </div>
    );
}
