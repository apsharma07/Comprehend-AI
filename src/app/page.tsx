import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export default function ReadingPage() {
  return (
    <div className="w-full space-y-8 animate-in fade-in-50">
      <header>
        <h1 className="text-4xl font-bold font-headline tracking-tight">Reading Comprehension</h1>
        <p className="text-muted-foreground mt-2">Read the passage below and try to understand its main points.</p>
      </header>
      <Separator />
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-headline">The Art of Communication</CardTitle>
          <CardDescription>An excerpt from "Modern Interpersonal Skills"</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full rounded-md border p-4">
            <p className="text-base leading-relaxed">
              Effective communication is the cornerstone of all successful human interaction. Whether in personal relationships or professional settings, the ability to convey thoughts, feelings, and ideas clearly and concisely is paramount. It is a skill that transcends cultural and linguistic barriers, forming the very fabric of society. True communication is not merely the transmission of information; it is a two-way process that involves sending a message and ensuring it is understood as intended. This requires not only clarity of speech but also active listening—the often-overlooked counterpart to eloquent expression.
              <br /><br />
              Active listening involves paying close attention to what the other person is saying, both verbally and non-verbally. It means suspending judgment, avoiding interruption, and providing feedback to show that you are engaged. This could be as simple as nodding or making eye contact, or as involved as paraphrasing what you've heard to confirm your understanding. When people feel heard, they are more likely to be open and honest, fostering an environment of trust and mutual respect.
              <br /><br />
              In the digital age, the modes of communication have expanded dramatically. We now interact through emails, text messages, social media, and video calls. While these tools offer unprecedented convenience, they also introduce new challenges. The absence of non-verbal cues like tone of voice and body language can lead to misunderstandings. An innocuously intended text can be perceived as sarcastic, or a brief email as curt. Therefore, digital communication demands an even greater level of precision and empathy.
              <br /><br />
              Mastering communication involves a continuous effort to improve self-awareness, empathy, and clarity. It's about understanding your audience, choosing the right medium for your message, and being receptive to feedback. By honing these skills, we can build stronger connections, resolve conflicts more effectively, and navigate the complexities of our interconnected world with greater confidence and grace.
            </p>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
