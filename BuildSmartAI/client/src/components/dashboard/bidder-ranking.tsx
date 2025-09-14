import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface BidderWithAnalysis {
  bid: any;
  bidder: any;
  analysis: {
    score: number;
    reasoning: string;
    strengths: string[];
    concerns: string[];
    recommendation: string;
  };
}

export function BidderRanking() {
  const queryClient = useQueryClient();
  const [projectId] = useState("default-project-id");

  const { data: bids, isLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "bids"],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/bids`);
      if (!response.ok) throw new Error("Failed to fetch bids");
      return response.json();
    },
  });

  const analyzeBidsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/analyze-bids`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to analyze bids");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "bids"] });
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 90) return "score-excellent";
    if (score >= 80) return "score-good";
    if (score >= 70) return "score-average";
    return "score-poor";
  };

  const getSafetyIcon = (rating: string) => {
    const ratingMap: { [key: string]: string } = {
      "A+": "fas fa-shield-alt text-green-600",
      "A": "fas fa-shield-alt text-green-500",
      "B+": "fas fa-shield-alt text-yellow-500",
      "B": "fas fa-shield-alt text-yellow-400",
      "C": "fas fa-shield-alt text-red-500",
    };
    return ratingMap[rating] || "fas fa-shield-alt text-gray-400";
  };

  if (isLoading) {
    return (
      <Card data-testid="bidder-ranking-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-8 w-32" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!bids || bids.length === 0) {
    return (
      <Card data-testid="bidder-ranking-card">
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center" data-testid="bidder-ranking-title">
            <i className="fas fa-trophy mr-2 text-primary"></i>
            AI Bidder Rankings
          </h3>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8" data-testid="no-bids-message">
            <i className="fas fa-gavel text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">No bids available for ranking</p>
            <p className="text-sm text-muted-foreground mt-2">Upload a tender document to receive bids</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="bidder-ranking-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center" data-testid="bidder-ranking-title">
            <i className="fas fa-trophy mr-2 text-primary"></i>
            AI Bidder Rankings
          </h3>
          <Button
            variant="outline"
            onClick={() => analyzeBidsMutation.mutate()}
            disabled={analyzeBidsMutation.isPending}
            data-testid="refresh-analysis-button"
          >
            <i className="fas fa-refresh mr-1"></i>
            {analyzeBidsMutation.isPending ? "Analyzing..." : "Refresh Analysis"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4" data-testid="bidder-list">
          {bids.map((bid: any, index: number) => (
            <div 
              key={bid.id} 
              className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
              data-testid={`bidder-item-${index}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <span className="text-primary font-bold text-lg" data-testid={`bidder-rank-${index}`}>
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground" data-testid={`bidder-company-${index}`}>
                      {bid.bidder?.company || "Unknown Company"}
                    </h4>
                    <p className="text-muted-foreground text-sm" data-testid={`bidder-specialty-${index}`}>
                      {bid.bidder?.specialties?.[0] || "General Construction"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm text-muted-foreground">Score:</span>
                    <span 
                      className={`font-semibold ${getScoreColor(parseFloat(bid.aiScore || "0"))}`}
                      data-testid={`bidder-score-${index}`}
                    >
                      {bid.aiScore || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Bid:</span>
                    <span className="font-semibold text-foreground" data-testid={`bidder-amount-${index}`}>
                      ${parseFloat(bid.amount).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center">
                    <i className="fas fa-clock text-muted-foreground mr-1"></i>
                    <span data-testid={`bidder-timeline-${index}`}>{bid.timeline || 12} months</span>
                  </div>
                  <div className="flex items-center">
                    <i className={getSafetyIcon(bid.bidder?.safetyRating)} mr-1></i>
                    <span data-testid={`bidder-safety-${index}`}>
                      Safety: {bid.bidder?.safetyRating || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <i className="fas fa-star text-yellow-500 mr-1"></i>
                    <span data-testid={`bidder-rating-${index}`}>
                      {bid.bidder?.averageRating || "0"}/5
                    </span>
                  </div>
                </div>
                {bid.aiReasoning && (
                  <p className="text-muted-foreground text-sm mt-2" data-testid={`bidder-reasoning-${index}`}>
                    <strong>AI Reasoning:</strong> {bid.aiReasoning}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
