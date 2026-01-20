"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

type TrainingResult = {
  message: string;
  accuracy: number;
  confusion_matrix: [[number, number], [number, number]];
};

export function TrainPassFailModel() {
  const { toast } = useToast();
  const [trainingResult, setTrainingResult] = useState<TrainingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleTrain = async () => {
    setIsLoading(true);
    setTrainingResult(null);
    setError(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/train_pass_fail_model", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An error occurred during training.");
      }

      setTrainingResult(data);
      toast({
        title: "Model Trained",
        description: "Pass/Fail prediction model trained successfully!",
      });
    } catch (err: any) {
      setError(err.message);
      toast({
        title: "Training Failed",
        description: err.message || "Please check the console for details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Train Pass/Fail Prediction Model</CardTitle>
        <CardDescription>
          Re-train the logistic regression model using the latest `student_data.csv` with added noise.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleTrain} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? "Training in Progress..." : "Start Training"}
        </Button>

        {trainingResult && (
          <div className="mt-6 space-y-2">
            <p className="text-sm text-green-600 flex items-center gap-2 font-medium">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              {trainingResult.message}
            </p>
            <h3 className="text-md font-semibold pt-2">Evaluation Metrics:</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5">
              <li><strong>Accuracy:</strong> {trainingResult.accuracy.toFixed(4)}</li>
                            <li><strong>Confusion Matrix:</strong>
                              <div className="mt-1 p-2 bg-secondary rounded-md text-xs whitespace-pre-wrap">
                                <p>True Negatives (Correctly predicted Fail): <strong>{trainingResult.confusion_matrix[0][0]}</strong></p>
                                <p>False Positives (Incorrectly predicted Pass): <strong>{trainingResult.confusion_matrix[0][1]}</strong></p>
                                <p>False Negatives (Incorrectly predicted Fail): <strong>{trainingResult.confusion_matrix[1][0]}</strong></p>
                                <p>True Positives (Correctly predicted Pass): <strong>{trainingResult.confusion_matrix[1][1]}</strong></p>
                              </div>
                              <p className="text-xs italic mt-1">
                                (Actual vs. Predicted)
                              </p>
                            </li>
            </ul>
          </div>
        )}

        {error && (
          <div className="mt-6 text-red-600">
            <h3 className="text-lg font-semibold">Error</h3>
            <p>{error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
