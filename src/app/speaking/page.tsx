'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, RefreshCw } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import React, { useState, useEffect, useCallback } from "react";

const topics = [
    "Describe your favorite holiday destination.",
    "What is your opinion on remote work?",
    "Talk about a book that has influenced you.",
    "What are the pros and cons of social media?",
    "If you could have any superpower, what would it be and why?",
];

export default function SpeakingPage() {
    const [topic, setTopic] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);

    const selectNewTopic = useCallback(() => {
        const newTopic = topics[Math.floor(Math.random() * topics.length)];
        setTopic(newTopic);
    }, []);
    
    useEffect(() => {
        selectNewTopic();
    }, [selectNewTopic]);

    useEffect(() => {
        if (!isRecording) {
            setTimeLeft(60);
            return;
        };

        if (timeLeft === 0) {
            setIsRecording(false);
            return;
        }

        const intervalId = setInterval(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);

        return () => clearInterval(intervalId);
    }, [isRecording, timeLeft]);

    const handleRecordToggle = () => {
        setIsRecording(!isRecording);
    };

    const handleNewTopic = () => {
        if (!isRecording) {
            selectNewTopic();
        }
    };

    return (
        <div className="w-full space-y-8 animate-in fade-in-50">
            <header>
                <h1 className="text-4xl font-bold font-headline tracking-tight">Speaking Test</h1>
                <p className="text-muted-foreground mt-2">Speak on the given topic for one minute. Your response will be "recorded" for self-assessment.</p>
            </header>
            <Separator />
            <Card className="w-full max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="font-headline">Your Topic</CardTitle>
                    <CardDescription>Click the new topic button if you want a different one.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-center">
                    <div className="p-6 bg-muted rounded-lg">
                        <p className="text-lg font-medium">{topic}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <div className="flex items-center gap-4">
                            <Button onClick={handleRecordToggle} size="lg" className={`w-36 transition-all duration-300 ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                                {isRecording ? <Square className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                                {isRecording ? 'Stop' : 'Record'}
                            </Button>
                            <div className="text-2xl font-mono font-bold w-16 text-center">{`00:${timeLeft.toString().padStart(2, '0')}`}</div>
                        </div>
                        <Button onClick={handleNewTopic} disabled={isRecording} variant="outline">
                            <RefreshCw className="mr-2 h-4 w-4" />
                            New Topic
                        </Button>
                    </div>
                    <div className="h-10 mt-4 relative w-full bg-muted rounded-full overflow-hidden">
                        <div className={`absolute top-0 left-0 h-full bg-primary transition-all duration-300 ${isRecording ? 'animate-pulse' : ''}`} style={{ width: isRecording ? '100%' : '0%' }}></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <p className="text-sm font-semibold text-muted-foreground">{isRecording ? "Recording..." : "Ready to record"}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
