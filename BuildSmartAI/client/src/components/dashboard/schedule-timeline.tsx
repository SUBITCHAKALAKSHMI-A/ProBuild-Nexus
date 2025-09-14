import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface ScheduleTask {
  id: string;
  name: string;
  duration: number;
  startDate: string;
  endDate: string;
  progress?: number;
}

export function ScheduleTimeline() {
  const queryClient = useQueryClient();
  const [projectId] = useState("default-project-id");

  const { data: schedule, isLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "schedule"],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/schedule`);
      if (!response.ok) throw new Error("Failed to fetch schedule");
      return response.json();
    },
  });

  const generateScheduleMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/generate-schedule`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Failed to generate schedule");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "schedule"] });
    },
  });

  const tasks: ScheduleTask[] = schedule?.tasks?.tasks || [
    {
      id: "1",
      name: "Site Preparation",
      duration: 2,
      startDate: "2024-01-15",
      endDate: "2024-01-29",
      progress: 25
    },
    {
      id: "2", 
      name: "Foundation Work",
      duration: 4,
      startDate: "2024-01-30",
      endDate: "2024-02-26",
      progress: 40
    },
    {
      id: "3",
      name: "Structural Frame", 
      duration: 6,
      startDate: "2024-02-27",
      endDate: "2024-04-09",
      progress: 30
    }
  ];

  if (isLoading) {
    return (
      <Card data-testid="schedule-timeline-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-8 w-32" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="schedule-timeline-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center" data-testid="schedule-title">
            <i className="fas fa-calendar-alt mr-2 text-primary"></i>
            AI-Generated Schedule
          </h3>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              data-testid="edit-schedule-button"
            >
              <i className="fas fa-edit"></i>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => generateScheduleMutation.mutate()}
              disabled={generateScheduleMutation.isPending}
              data-testid="generate-schedule-button"
            >
              <i className="fas fa-refresh"></i>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="download-schedule-button"
            >
              <i className="fas fa-download"></i>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4" data-testid="schedule-tasks">
          {tasks.map((task, index) => (
            <div 
              key={task.id} 
              className="flex items-center space-x-4 p-3 bg-muted/50 rounded-lg"
              data-testid={`schedule-task-${index}`}
            >
              <div className="w-40 font-medium text-sm" data-testid={`task-name-${index}`}>
                {task.name}
              </div>
              <div className="flex-1 relative">
                <div className="h-6 bg-border rounded-full">
                  <div 
                    className="gantt-bar h-full rounded-full transition-all duration-500" 
                    style={{ width: `${task.progress || 0}%` }}
                    data-testid={`task-progress-${index}`}
                  ></div>
                </div>
                <span 
                  className="absolute right-0 top-0 text-xs text-muted-foreground"
                  data-testid={`task-duration-${index}`}
                >
                  {task.duration} weeks
                </span>
              </div>
              <span 
                className="text-sm text-muted-foreground min-w-fit"
                data-testid={`task-dates-${index}`}
              >
                {new Date(task.startDate).toLocaleDateString()} - {new Date(task.endDate).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
        
        <div className="mt-4 p-4 bg-accent rounded-lg" data-testid="ai-recommendation">
          <div className="flex items-start space-x-3">
            <i className="fas fa-lightbulb text-primary mt-1"></i>
            <div>
              <p className="font-medium text-accent-foreground" data-testid="recommendation-title">
                AI Recommendation
              </p>
              <p className="text-sm text-muted-foreground mt-1" data-testid="recommendation-text">
                {generateScheduleMutation.isPending 
                  ? "Analyzing project requirements..." 
                  : "Consider overlapping foundation and site prep phases to reduce timeline by 1 week. Weather conditions favorable for January start."
                }
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
