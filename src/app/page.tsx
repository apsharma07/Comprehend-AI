'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState, useRef, useCallback } from "react";
import { generateReadingPassage } from "@/ai/flows/generate-reading-passage";
import { useToast } from "@/hooks/use-toast";
import { Loader, Wand2, Mic, Square, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { speechToText } from "@/ai/flows/speech-to-text";
import { analyzeSpeech } from "@/ai/flows/analyze-speech";
import { FeedbackCard } from "@/components/feedback-card";

export default function ReadingPage() {
  const [sentences, setSentences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{ feedback: string; score: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const fetchSentences = useCallback(async () => {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await generateReadingPassage({ topic: "The Art of Communication" });
      setSentences(result.sentences);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to generate reading sentences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSentences();
  }, [fetchSentences]);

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
              const fullPassage = sentences.join(' ');
              const result = await analyzeSpeech({ topic: `Read the following sentences: "${fullPassage}"`, transcription });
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

  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight">Reading Comprehension</h1>
          <p className="text-muted-foreground mt-2">Read the sentences below, record yourself, and get feedback on your pronunciation.</p>
        </div>
        <div className="flex items-center gap-4">
            <Button onClick={fetchSentences} variant="outline" disabled={isLoading} className="hidden sm:flex">
                <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                New Sentences
            </Button>
            <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
        </div>
      </header>
       <div className="flex sm:hidden">
            <Button onClick={fetchSentences} variant="outline" disabled={isLoading} className="w-full">
                <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                New Sentences
            </Button>
      </div>
      <Separator />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="font-headline">Reading Sentences</CardTitle>
            <CardDescription>An AI-generated list of sentences</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96 w-full rounded-md border p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="flex flex-col items-center gap-4 text-muted-foreground">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p>Generating sentences...</p>
                  </div>
                </div>
              ) : (
                <ol className="list-decimal list-inside space-y-3">
                  {sentences.map((sentence, index) => (
                    <li key={index} className="text-base leading-relaxed">
                      {sentence}
                    </li>
                  ))}
                </ol>
              )}
            </ScrollArea>
            <div className="mt-4 flex justify-center">
              <Button onClick={handleRecordToggle} size="lg" disabled={isLoading || isAnalyzing} className={`transition-all duration-300 w-48 ${isRecording ? 'bg-destructive hover:bg-destructive/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
                  {isRecording ? <Square className="mr-2 h-4 w-4 animate-pulse" /> : <Mic className="mr-2 h-4 w-4" />}
                  {isRecording ? 'Stop Recording' : 'Record Reading'}
              </Button>
            </div>
          </CardContent>
        </Card>
        <FeedbackCard analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
      </div>
    </div>
  );
}
