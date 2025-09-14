import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";

export function StatsCards() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/stats"],
    queryFn: async () => {
      const response = await fetch("/api/stats?ownerId=default-owner-id");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-16 bg-muted rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  const statsData = [
    {
      title: "Active Projects",
      value: stats?.activeProjects || 0,
      icon: "fas fa-building",
      color: "primary",
      change: "+8.2%",
      period: "from last month"
    },
    {
      title: "Total Bids", 
      value: stats?.totalBids || 0,
      icon: "fas fa-gavel",
      color: "secondary",
      change: "+12.5%",
      period: "from last week"
    },
    {
      title: "Team Members",
      value: stats?.teamMembers || 0,
      icon: "fas fa-users", 
      color: "accent",
      change: "+4.1%",
      period: "new this month"
    },
    {
      title: "AI Recommendations",
      value: stats?.aiRecommendations || 0,
      icon: "fas fa-robot",
      color: "muted",
      change: "Pending review",
      period: ""
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-cards">
      {statsData.map((stat, index) => (
        <Card key={index} className="p-6" data-testid={`stat-card-${stat.title.toLowerCase().replace(' ', '-')}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm" data-testid={`stat-title-${index}`}>{stat.title}</p>
              <p className="text-2xl font-bold text-foreground" data-testid={`stat-value-${index}`}>{stat.value}</p>
            </div>
            <div className={`bg-${stat.color}/10 p-3 rounded-lg`}>
              <i className={`${stat.icon} text-${stat.color} text-xl`}></i>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600" data-testid={`stat-change-${index}`}>
              <i className="fas fa-arrow-up mr-1"></i>{stat.change}
            </span>
            {stat.period && (
              <span className="text-muted-foreground ml-2" data-testid={`stat-period-${index}`}>
                {stat.period}
              </span>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
