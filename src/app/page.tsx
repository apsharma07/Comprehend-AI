'use client';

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
    <div className="w-full space-y-4">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Reading Comprehension</h1>
        <div className="flex items-center gap-4">
            <Button onClick={fetchSentences} variant="outline" disabled={isLoading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                New Sentences
            </Button>
            <Wand2 className="h-6 w-6 text-primary" />
        </div>
      </header>
      <Separator />
      <div className="w-full">
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <Loader className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4">
            {sentences.map((sentence, index) => (
              <SentenceReader key={index} sentence={sentence} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
