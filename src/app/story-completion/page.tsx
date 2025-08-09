'use client';

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BotMessageSquare, Loader, Wand2, Mic, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { completeStory } from '@/ai/flows/complete-story';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from '@/components/ui/scroll-area';
import { speechToText } from '@/ai/flows/speech-to-text';

const FormSchema = z.object({
  paragraph: z.string().min(10, {
    message: 'Paragraph must be at least 10 characters.',
  }).max(500, {
    message: 'Paragraph must not be longer than 500 characters.'
  }),
});

const exampleParagraphs = [
    "The old lighthouse keeper squinted at the horizon. For fifty years he had watched the sun dip into the sea, but tonight was different. A strange green light pulsed just beyond the waves, and it seemed to be getting closer...",
    "Elara found the dusty book in the forgotten corner of the library. Its leather cover was cold to the touch, and it had no title. As she opened it, the symbols on the first page began to glow, and the air around her grew heavy with the scent of ozone and old magic...",
    "The detective stared at the single, mud-stained glove left at the crime scene. It was a high-end leather glove, completely out of place in the grimy alley. But the strangest part was the small, intricate gear stitched into the palm...",
];

export default function StoryCompletionPage() {
  const [completedStory, setCompletedStory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const { toast } = useToast();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      paragraph: '',
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setCompletedStory('');
    try {
      const result = await completeStory(data);
      setCompletedStory(result.completedStory);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to complete the story. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }
  
  const setExample = () => {
    const example = exampleParagraphs[Math.floor(Math.random() * exampleParagraphs.length)];
    form.setValue('paragraph', example);
  }
  
  const handleRecordToggle = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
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
      setIsTranscribing(true);
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          try {
              const { transcription } = await speechToText({ audioDataUri: base64Audio });
              form.setValue('paragraph', transcription);
          } catch(error) {
              console.error(error);
              toast({
                  title: "Error",
                  description: "Failed to transcribe your speech.",
                  variant: "destructive",
              });
          } finally {
              setIsTranscribing(false);
          }
      };
  }

  return (
      <div className="w-full space-y-8 animate-in fade-in-50">
        <header>
          <h1 className="text-4xl font-bold font-headline tracking-tight">Story Completion</h1>
          <p className="text-muted-foreground mt-2">Enter an incomplete paragraph, or record one with your voice, and let AI craft the rest of the story.</p>
        </header>
        <Separator />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Your Story Starter</CardTitle>
                    <CardDescription>Provide an opening paragraph to get started.</CardDescription>
                </CardHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardContent>
                            <FormField
                                control={form.control}
                                name="paragraph"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Incomplete Paragraph</FormLabel>
                                        <FormControl>
                                          <div className="relative">
                                            <Textarea
                                                placeholder="e.g., The old clockmaker nervously checked his watch. It was almost midnight, and the strange customer who had ordered the peculiar golden timepiece was due any moment..."
                                                className="resize-none h-48 pr-12"
                                                {...field}
                                            />
                                            <Button type="button" size="icon" onClick={handleRecordToggle} disabled={isLoading || isTranscribing} className={`absolute right-2 top-2 rounded-full transition-all ${isRecording ? 'bg-destructive' : 'bg-primary'}`}>
                                                {isTranscribing ? <Loader className="animate-spin" /> : isRecording ? <Square /> : <Mic />}
                                            </Button>
                                          </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter className="flex justify-between">
                            <Button type="button" variant="ghost" onClick={setExample} disabled={isRecording || isLoading}>Try an Example</Button>
                            <Button type="submit" disabled={isLoading || isRecording || isTranscribing} className="bg-primary text-primary-foreground hover:bg-primary/90">
                                {isLoading ? (
                                    <>
                                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <BotMessageSquare className="mr-2 h-4 w-4" />
                                        Complete Story
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>

            <Card className="flex flex-col min-h-[460px]">
                <CardHeader>
                    <CardTitle className="font-headline">Completed Story</CardTitle>
                    <CardDescription>The AI-generated continuation of your story will appear here.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full">
                           <div className="flex flex-col items-center gap-4 text-muted-foreground">
                             <Wand2 className="h-12 w-12 animate-pulse text-primary" />
                             <p>The AI is weaving its magic...</p>
                           </div>
                        </div>
                    ) : (
                        <ScrollArea className="h-72 w-full">
                          <div className="prose prose-sm sm:prose-base max-w-none">
                              {completedStory ? (
                                  <p className="text-foreground whitespace-pre-wrap">{completedStory}</p>
                              ) : (
                                  <p className="text-muted-foreground">Your completed story will be displayed here once generated.</p>
                              )}
                          </div>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
  );
}
