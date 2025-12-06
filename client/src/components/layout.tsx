import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { storage } from "@/lib/storage";
import { 
  LayoutDashboard, 
  Users, 
  Book, 
  FileText, 
  Receipt, 
  Undo2, 
  Settings, 
  FileBarChart, 
  History, 
  LogOut,
  Menu
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const user = storage.getUser();

  useEffect(() => {
    if (!user && location !== "/login") {
      setLocation("/login");
    }
  }, [user, location, setLocation]);

  const handleLogout = () => {
    storage.logout();
    setLocation("/login");
    toast({
      title: "Déconnexion réussie",
      description: "À bientôt !",
    });
  };

  const navItems = [
    { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
    { href: "/clients", label: "Clients", icon: Users },
    { href: "/livres", label: "Livres", icon: Book },
    { href: "/devis", label: "Devis", icon: FileText },
    { href: "/factures", label: "Factures", icon: Receipt },
    { href: "/avoirs", label: "Avoirs", icon: Undo2 },
    { href: "/etats", label: "États & Rapports", icon: FileBarChart },
    { href: "/parametres", label: "Paramètres", icon: Settings },
    { href: "/logs", label: "Journal", icon: History },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold tracking-tight text-primary">Norsud</h1>
        <p className="text-sm text-muted-foreground">Gestion Commerciale</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || location.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href}>
              <a className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="text-sm">
            <p className="font-medium">{user?.username}</p>
            <p className="text-xs text-muted-foreground">Administrateur</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Déconnexion
        </Button>
      </div>
    </div>
  );

  if (location === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 shrink-0">
        <NavContent />
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="fixed top-4 left-4 z-50">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-sidebar-border">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-6 md:p-8 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}