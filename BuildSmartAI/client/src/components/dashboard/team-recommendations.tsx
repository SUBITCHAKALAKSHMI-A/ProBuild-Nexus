import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface Professional {
  id: string;
  userId: string;
  profession: string;
  experience: number;
  averageRating: string;
  completedProjects: number;
  availability: string;
  user?: {
    firstName: string;
    lastName: string;
    avatar?: string;
  };
}

export function TeamRecommendations() {
  const { data: professionals = [], isLoading } = useQuery({
    queryKey: ["/api/professionals"],
    queryFn: async () => {
      const response = await fetch("/api/professionals?limit=5");
      if (!response.ok) throw new Error("Failed to fetch professionals");
      return response.json();
    },
  });

  const getScoreColor = (rating: number) => {
    if (rating >= 4.8) return "score-excellent";
    if (rating >= 4.5) return "score-good";
    if (rating >= 4.0) return "score-average";
    return "score-poor";
  };

  const getDefaultAvatar = (profession: string) => {
    const avatarMap: { [key: string]: string } = {
      architect: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
      engineer: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
      project_manager: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60",
    };
    return avatarMap[profession] || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60";
  };

  if (isLoading) {
    return (
      <Card data-testid="team-recommendations-card">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock data if no professionals available
  const mockProfessionals = [
    {
      id: "1",
      profession: "architect", 
      firstName: "James",
      lastName: "Rodriguez",
      averageRating: "4.9",
      completedProjects: 15,
      title: "Senior Architect"
    },
    {
      id: "2",
      profession: "engineer",
      firstName: "Maria", 
      lastName: "Chen",
      averageRating: "4.8",
      completedProjects: 22,
      title: "Structural Engineer"
    },
    {
      id: "3",
      profession: "project_manager",
      firstName: "David",
      lastName: "Park", 
      averageRating: "4.7",
      completedProjects: 31,
      title: "Project Manager"
    }
  ];

  const displayProfessionals = professionals.length > 0 ? professionals : mockProfessionals;

  return (
    <Card data-testid="team-recommendations-card">
      <CardHeader>
        <h3 className="text-lg font-semibold flex items-center" data-testid="team-recommendations-title">
          <i className="fas fa-users mr-2 text-primary"></i>
          Recommended Team
        </h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-3" data-testid="professionals-list">
          {displayProfessionals.map((professional: any, index: number) => (
            <div 
              key={professional.id}
              className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:shadow-md transition-shadow"
              data-testid={`professional-item-${index}`}
            >
              <img 
                src={professional.user?.avatar || getDefaultAvatar(professional.profession)}
                alt="Professional avatar" 
                className="w-12 h-12 rounded-full object-cover"
                data-testid={`professional-avatar-${index}`}
              />
              <div className="flex-1">
                <h4 className="font-medium text-sm" data-testid={`professional-name-${index}`}>
                  {professional.user ? 
                    `${professional.user.firstName} ${professional.user.lastName}` :
                    `${professional.firstName} ${professional.lastName}`
                  }
                </h4>
                <p className="text-muted-foreground text-xs" data-testid={`professional-title-${index}`}>
                  {professional.title || professional.profession?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                </p>
                <div className="flex items-center mt-1">
                  <span 
                    className={`text-xs font-medium ${getScoreColor(parseFloat(professional.averageRating))}`}
                    data-testid={`professional-rating-${index}`}
                  >
                    ★ {professional.averageRating}
                  </span>
                  <span 
                    className="text-muted-foreground text-xs ml-2"
                    data-testid={`professional-projects-${index}`}
                  >
                    {professional.completedProjects} projects
                  </span>
                </div>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                data-testid={`add-professional-${index}`}
              >
                <i className="fas fa-plus"></i>
              </Button>
            </div>
          ))}
        </div>
        
        <Button 
          variant="outline" 
          className="w-full mt-4"
          data-testid="view-all-professionals-button"
        >
          View All Professionals
        </Button>
      </CardContent>
    </Card>
  );
}
