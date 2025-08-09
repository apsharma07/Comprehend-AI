import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader, BotMessageSquare, BarChart, FileText } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface FeedbackCardProps {
    isAnalyzing: boolean;
    analysisResult: {
        feedback: string;
        score: number;
        transcription?: string;
    } | null;
    showTranscription?: boolean;
}

export function FeedbackCard({ isAnalyzing, analysisResult, showTranscription = false }: FeedbackCardProps) {
    return (
        <Card className="min-h-[380px]">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                   <BotMessageSquare /> AI Feedback
                </CardTitle>
                <CardDescription>Your speech analysis will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <Loader className="h-10 w-10 animate-spin text-primary" />
                        <p className="mt-4">Analyzing your response...</p>
                    </div>
                ) : analysisResult ? (
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold flex items-center gap-2"><BarChart className="h-4 w-4" />Overall Score</h3>
                            <div className="flex items-center gap-4 mt-2">
                                <Progress value={analysisResult.score} className="w-full" />
                                <span className="font-bold text-lg text-primary">{analysisResult.score}%</span>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold">Feedback</h3>
                            <p className="text-sm text-muted-foreground mt-2 bg-muted/50 p-3 rounded-md">{analysisResult.feedback}</p>
                        </div>
                        {showTranscription && analysisResult.transcription && (
                            <div>
                                <h3 className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4" />Transcription</h3>
                                <p className="text-sm text-muted-foreground mt-2 bg-muted/50 p-3 rounded-md italic">"{analysisResult.transcription}"</p>
                            </div>
                        )}
                    </div>
                ) : (
                     <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                        <p>Complete a recording to see your feedback.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
