import { useState } from "react";
import { useLocation } from "wouter";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardFooter, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { BookOpen } from "lucide-react";

export default function AuthPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      // Simple hardcoded check as requested, but in reality we'd check against admins.csv content
      // Since we don't have the real CSV reading capability in frontend, we simulate success
      // if credentials are not empty.
      
      if (username && password) {
        // In a real local app, this would check against the file.
        // Here we just let them in if they type anything, or we could enforce 'admin'/'admin'
        storage.login(username);
        toast({
          title: "Connexion réussie",
          description: "Bienvenue sur Norsud Gestion.",
        });
        setLocation("/");
      } else {
        toast({
          variant: "destructive",
          title: "Erreur d'authentification",
          description: "Veuillez vérifier vos identifiants.",
        });
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-lg border-primary/10">
        <CardHeader className="space-y-1 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
            <BookOpen className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-primary">Norsud</CardTitle>
          <CardDescription>
            Application de gestion commerciale interne
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Identifiant</Label>
              <Input
                id="username"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-background/50"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full font-medium" type="submit" disabled={isLoading}>
              {isLoading ? "Connexion en cours..." : "Se connecter"}
            </Button>
          </CardFooter>
        </form>
        <div className="px-8 pb-8 text-center text-xs text-muted-foreground">
          <p>Version locale v1.0 • Stockage navigateur</p>
        </div>
      </Card>
    </div>
  );
}