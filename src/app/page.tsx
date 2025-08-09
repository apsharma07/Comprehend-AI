'use client';

import { Separator } from "@/components/ui/separator";
import { useEffect, useState } from "react";
import { generateReadingPassage } from "@/ai/flows/generate-reading-passage";
import { useToast } from "@/hooks/use-toast";
import { Loader, Wand2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SentenceReader } from "@/components/sentence-reader";

const topics = [
    "The Future of Space Exploration",
    "The Importance of bees",
    "The History of the Internet",
    "The Wonders of the Deep Sea",
    "The Art of Storytelling",
    "The Science of Happiness",
    "The Rise of Artificial Intelligence",
    "The Secrets of Ancient Civilizations",
    "The Power of Renewable Energy",
    "The Evolution of Music",
];

export default function ReadingPage() {
  const [sentences, setSentences] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTopic, setCurrentTopic] = useState('');
  const { toast } = useToast();

  const fetchSentences = () => {
    setIsLoading(true);
    setSentences([]);
    try {
      const randomTopic = topics[Math.floor(Math.random() * topics.length)];
      setCurrentTopic(randomTopic);
      generateReadingPassage({ topic: randomTopic }).then(result => {
        setSentences(result.sentences);
        setIsLoading(false);
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to generate reading sentences. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSentences();
  }, []);


  return (
    <div className="w-full space-y-4">
      <header className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reading Comprehension</h1>
          {currentTopic && <p className="text-muted-foreground">{currentTopic}</p>}
        </div>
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
