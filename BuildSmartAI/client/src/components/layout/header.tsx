export function Header() {
  return (
    <header className="bg-card border-b border-border p-6" data-testid="header">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">Dashboard</h2>
          <p className="text-muted-foreground" data-testid="page-description">
            Manage your construction projects with AI-powered insights
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            className="relative p-2 text-muted-foreground hover:text-foreground"
            data-testid="notifications-button"
          >
            <i className="fas fa-bell text-lg"></i>
            <span 
              className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center"
              data-testid="notification-count"
            >
              3
            </span>
          </button>
          <button 
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            data-testid="new-project-button"
          >
            <i className="fas fa-plus mr-2"></i>
            New Project
          </button>
        </div>
      </div>
    </header>
  );
}
