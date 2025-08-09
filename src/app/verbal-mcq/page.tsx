'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const mcqData = [
    {
        question: "Choose the word that is most nearly opposite in meaning to 'EPHEMERAL'.",
        options: ["Transient", "Eternal", "Mundane", "Artificial"],
        answer: "Eternal",
    },
    {
        question: "Which of the following is a synonym for 'UBIQUITOUS'?",
        options: ["Scarce", "Pervasive", "Obscure", "Unique"],
        answer: "Pervasive",
    },
    {
        question: "Complete the analogy: Pen is to Writer as ___ is to Painter.",
        options: ["Easel", "Canvas", "Brush", "Studio"],
        answer: "Brush",
    },
    {
        question: "The politician's speech was full of ___, saying much but meaning little.",
        options: ["Platitudes", "Nuances", "Subtleties", "Facts"],
        answer: "Platitudes",
    },
    {
        question: "Identify the meaning of the idiom 'to bite the bullet'.",
        options: ["To eat something unpleasant", "To get dental surgery", "To face a difficult situation with courage", "To make a mistake"],
        answer: "To face a difficult situation with courage",
    }
];

export default function VerbalMcqPage() {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [isAnswered, setIsAnswered] = useState(false);
    const [showResult, setShowResult] = useState(false);

    const currentQuestion = mcqData[currentQuestionIndex];

    const handleNext = () => {
        if (isAnswered && selectedOption === currentQuestion.answer) {
            setScore(score + 1);
        }

        setSelectedOption(null);
        setIsAnswered(false);
        if (currentQuestionIndex < mcqData.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            setShowResult(true);
        }
    };
    
    const handleSubmit = () => {
        setIsAnswered(true);
    };

    const restartQuiz = () => {
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setScore(0);
        setIsAnswered(false);
        setShowResult(false);
    };

    if (showResult) {
        return (
            <div className="w-full max-w-2xl mx-auto text-center space-y-8 animate-in fade-in-50">
                <header>
                    <h1 className="text-4xl font-bold font-headline tracking-tight">Quiz Complete!</h1>
                    <p className="text-muted-foreground mt-2">Here's how you did.</p>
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
                <Button onClick={restartQuiz} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                </Button>
            </div>
        );
    }
    
    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight">Verbal MCQs</h1>
                <p className="text-muted-foreground mt-2">Test your vocabulary and verbal reasoning skills.</p>
            </header>
            <Separator />
            <Card className="max-w-3xl mx-auto">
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
                    <div className="flex justify-end pt-4">
                        {isAnswered ? (
                            <Button onClick={handleNext} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {currentQuestionIndex === mcqData.length - 1 ? 'Finish Quiz' : 'Next Question'}
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} size="lg" disabled={!selectedOption} className="bg-primary text-primary-foreground hover:bg-primary/90">Submit Answer</Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
