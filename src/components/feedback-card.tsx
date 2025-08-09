import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader, BotMessageSquare } from "lucide-react";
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
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                   <BotMessageSquare /> AI Feedback
                </CardTitle>
                <CardDescription>Your speech analysis will appear here.</CardDescription>
            </CardHeader>
            <CardContent>
                {isAnalyzing ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader className="h-10 w-10 animate-spin text-primary" />
                    </div>
                ) : analysisResult ? (
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold">Overall Score</h3>
                            <div className="flex items-center gap-4">
                                <Progress value={analysisResult.score} />
                                <span className="font-bold">{analysisResult.score}%</span>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold">Feedback</h3>
                            <p className="text-sm text-muted-foreground">{analysisResult.feedback}</p>
                        </div>
                        {showTranscription && analysisResult.transcription && (
                            <div>
                                <h3 className="font-semibold">Transcription</h3>
                                <p className="text-sm text-muted-foreground italic">"{analysisResult.transcription}"</p>
                            </div>
                        )}
                    </div>
                ) : (
                     <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>Complete a recording to see your feedback.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
