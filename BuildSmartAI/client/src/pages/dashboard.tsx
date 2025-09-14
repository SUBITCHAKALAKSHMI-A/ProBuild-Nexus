import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TenderUpload } from "@/components/dashboard/tender-upload";
import { BidderRanking } from "@/components/dashboard/bidder-ranking";
import { ScheduleTimeline } from "@/components/dashboard/schedule-timeline";
import { AIAssistant } from "@/components/dashboard/ai-assistant";
import { TeamRecommendations } from "@/components/dashboard/team-recommendations";
import { ReputationScores } from "@/components/dashboard/reputation-scores";

export default function Dashboard() {
  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-hidden">
        <Header />
        
        <div className="p-6 overflow-y-auto h-[calc(100vh-120px)]">
          <StatsCards />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            <div className="lg:col-span-2 space-y-8">
              <TenderUpload />
              <BidderRanking />
              <ScheduleTimeline />
            </div>
            
            <div className="space-y-8">
              <AIAssistant />
              <TeamRecommendations />
              <ReputationScores />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
