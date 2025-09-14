import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  FileText, 
  Users, 
  Calendar, 
  Star, 
  Bot, 
  HardHat, 
  Settings 
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3, current: location === "/" || location === "/dashboard" },
    { name: "Tenders", href: "/tenders", icon: FileText, current: location === "/tenders" },
    { name: "Team Management", href: "/teams", icon: Users, current: location === "/teams" },
    { name: "Schedules", href: "/schedules", icon: Calendar, current: location === "/schedules" },
    { name: "Reputation", href: "/reputation", icon: Star, current: location === "/reputation" },
    { name: "AI Assistant", href: "/ai", icon: Bot, current: location === "/ai" },
  ];

  return (
    <aside className="w-64 bg-secondary text-secondary-foreground flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-secondary/20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <HardHat className="text-primary-foreground w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold" data-testid="app-title">ConstructIQ</h1>
            <p className="text-xs text-secondary-foreground/70">AI Construction Management</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const IconComponent = item.icon;
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <div 
                    className={`
                      flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors cursor-pointer
                      ${item.current 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-secondary/50 text-secondary-foreground'
                      }
                    `}
                    data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                  >
                    <IconComponent className="w-5 h-5" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-secondary/20">
        <div className="flex items-center space-x-3">
          <img 
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100" 
            alt="User avatar" 
            className="w-10 h-10 rounded-full object-cover"
            data-testid="user-avatar"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium" data-testid="user-name">Sarah Mitchell</p>
            <p className="text-xs text-secondary-foreground/70" data-testid="user-role">Project Owner</p>
          </div>
          <button 
            className="text-secondary-foreground/70 hover:text-secondary-foreground"
            data-testid="user-settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
