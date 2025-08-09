'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState, useCallback } from "react";
import { generateReadingPassage } from "@/ai/flows/generate-reading-passage";
import { useToast } from "@/hooks/use-toast";
import { Loader, Wand2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SentenceReader } from "@/components/sentence-reader";

export default function ReadingPage() {
  const [sentences, setSentences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchSentences = useCallback(async () => {
    setIsLoading(true);
    setSentences([]);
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
      <div className="w-full">
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="flex flex-col items-center gap-4 text-muted-foreground">
              <Loader className="h-12 w-12 animate-spin text-primary" />
              <p>Generating sentences...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-8 max-w-2xl mx-auto">
            {sentences.map((sentence, index) => (
              <SentenceReader key={index} sentence={sentence} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
