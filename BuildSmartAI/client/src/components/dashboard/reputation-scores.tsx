import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ReputationData {
  scores: any[];
  averageRating: number;
}

export function ReputationScores() {
  const { data: reputation, isLoading } = useQuery({
    queryKey: ["/api/reputation", "default-user-id"],
    queryFn: async () => {
      const response = await fetch("/api/reputation/default-user-id");
      if (!response.ok) throw new Error("Failed to fetch reputation");
      return response.json();
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return "score-excellent";
    if (score >= 4.0) return "score-good";
    if (score >= 3.5) return "score-average";
    return "score-poor";
  };

  if (isLoading) {
    return (
      <Card data-testid="reputation-scores-card">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-6 w-full" />
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock data if no reputation available
  const mockScores = {
    overall: 4.6,
    delivery: 4.8,
    communication: 4.7,
    budget: 4.3,
    safety: 4.9,
    projectCount: 28
  };

  const scores = reputation?.scores || [];
  const averageRating = reputation?.averageRating || mockScores.overall;

  // Calculate individual category averages from scores or use mock data
  const categoryScores = scores.length > 0 ? {
    delivery: scores.reduce((sum: number, score: any) => sum + parseFloat(score.deliveryScore || 0), 0) / scores.length,
    communication: scores.reduce((sum: number, score: any) => sum + parseFloat(score.communicationScore || 0), 0) / scores.length,
    budget: scores.reduce((sum: number, score: any) => sum + parseFloat(score.budgetScore || 0), 0) / scores.length,
    safety: scores.reduce((sum: number, score: any) => sum + parseFloat(score.safetyScore || 0), 0) / scores.length,
  } : mockScores;

  return (
    <Card data-testid="reputation-scores-card">
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center" data-testid="reputation-title">
          <i className="fas fa-chart-line mr-2 text-primary"></i>
          Reputation Overview
        </h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between" data-testid="overall-score">
            <span className="text-sm text-muted-foreground">Your Score</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 h-2 bg-border rounded-full">
                <div 
                  className="h-full bg-green-500 rounded-full transition-all duration-500" 
                  style={{ width: `${(averageRating / 5) * 100}%` }}
                  data-testid="overall-score-bar"
                ></div>
              </div>
              <span 
                className={`text-sm font-semibold ${getScoreColor(averageRating)}`}
                data-testid="overall-score-value"
              >
                {averageRating.toFixed(1)}/5
              </span>
            </div>
          </div>
          
          <div className="space-y-2 text-sm" data-testid="category-scores">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span 
                className={getScoreColor(categoryScores.delivery)}
                data-testid="delivery-score"
              >
                {categoryScores.delivery.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Communication</span>
              <span 
                className={getScoreColor(categoryScores.communication)}
                data-testid="communication-score"
              >
                {categoryScores.communication.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Budget</span>
              <span 
                className={getScoreColor(categoryScores.budget)}
                data-testid="budget-score"
              >
                {categoryScores.budget.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Safety</span>
              <span 
                className={getScoreColor(categoryScores.safety)}
                data-testid="safety-score"
              >
                {categoryScores.safety.toFixed(1)}
              </span>
            </div>
          </div>
          
          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground" data-testid="project-count">
              Based on {scores.length || mockScores.projectCount} completed projects and peer reviews
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
