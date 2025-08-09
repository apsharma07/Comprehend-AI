'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { generateReadingPassage } from "@/ai/flows/generate-reading-passage";
import { useToast } from "@/hooks/use-toast";
import { Loader, Wand2 } from "lucide-react";

export default function ReadingPage() {
  const [passage, setPassage] = useState<{title: string, passage: string} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPassage = async () => {
      setIsLoading(true);
      try {
        const result = await generateReadingPassage({ topic: "The Art of Communication" });
        setPassage(result);
      } catch (error) {
        console.error(error);
        toast({
          title: "Error",
          description: "Failed to generate a reading passage. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchPassage();
  }, [toast]);

  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold font-headline tracking-tight">Reading Comprehension</h1>
          <p className="text-muted-foreground mt-2">Read the passage below and try to understand its main points.</p>
        </div>
        <Wand2 className="h-8 w-8 text-primary hidden sm:block" />
      </header>
      <Separator />
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-headline">{passage?.title || 'Loading...'}</CardTitle>
          <CardDescription>An AI-generated passage</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full rounded-md border p-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                 <div className="flex flex-col items-center gap-4 text-muted-foreground">
                   <Loader className="h-12 w-12 animate-spin text-primary" />
                   <p>Generating passage...</p>
                 </div>
              </div>
            ) : (
               <p className="text-base leading-relaxed whitespace-pre-wrap">
                 {passage?.passage}
               </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
