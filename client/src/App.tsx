import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import AuthPage from "@/pages/auth-page";
import ClientsPage from "@/pages/clients";
import LivresPage from "@/pages/livres";
import DevisListPage from "@/pages/devis-list";
import DevisFormPage from "@/pages/devis-form";
import DevisDetailPage from "@/pages/devis-detail";
import FacturesListPage from "@/pages/factures-list";
import FactureFormPage from "@/pages/factures-form";
import FactureDetailPage from "@/pages/factures-detail";
import BonPreparationPage from "@/pages/bp-page";
import ParametresPage from "./pages/parametres";
import LogsPage from "./pages/logs";
import EtatsPage from "./pages/etats";
import AvoirsListPage from "./pages/avoirs-list";
import AvoirFormPage from "./pages/avoirs-form";
import AvoirDetailPage from "./pages/avoirs-detail";

import { useEffect, useState } from "react";
import { storage } from "@/lib/storage";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalClients: 0,
    totalLivres: 0,
    caMensuel: 0,
    facturesEnAttente: 0
  });

  useEffect(() => {
    // Refresh stats
    setStats(storage.getStats());
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Tableau de bord</h1>
        <div className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 bg-card rounded-lg border shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-muted-foreground">Chiffre d'affaires (Mois)</h3>
          <p className="text-2xl font-bold mt-2 font-mono text-primary">{stats.caMensuel.toFixed(3)} DT</p>
        </div>
        <div className="p-6 bg-card rounded-lg border shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-muted-foreground">Factures en attente</h3>
          <p className="text-2xl font-bold mt-2 font-mono">{stats.facturesEnAttente}</p>
        </div>
        <div className="p-6 bg-card rounded-lg border shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-muted-foreground">Clients actifs</h3>
          <p className="text-2xl font-bold mt-2 font-mono">{stats.totalClients}</p>
        </div>
        <div className="p-6 bg-card rounded-lg border shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-sm font-medium text-muted-foreground">Livres en catalogue</h3>
          <p className="text-2xl font-bold mt-2 font-mono">{stats.totalLivres}</p>
        </div>
      </div>
    </div>
  );
};

function Router() {
  return (
    <Switch>
      <Route path="/login" component={AuthPage} />
      <Route path="/factures/:id/bp" component={BonPreparationPage} />
      
      {/* Catch-all route for authenticated pages */}
      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Dashboard} />
            
            <Route path="/clients" component={ClientsPage} />
            <Route path="/livres" component={LivresPage} />
            
            <Route path="/devis" component={DevisListPage} />
            <Route path="/devis/nouveau" component={DevisFormPage} />
            <Route path="/devis/:id" component={DevisDetailPage} />
            
            <Route path="/factures" component={FacturesListPage} />
            <Route path="/factures/nouveau" component={FactureFormPage} />
            <Route path="/factures/:id" component={FactureDetailPage} />

            <Route path="/avoirs" component={AvoirsListPage} />
            <Route path="/avoirs/nouveau" component={AvoirFormPage} />
            <Route path="/avoirs/:id" component={AvoirDetailPage} />

            <Route path="/etats" component={EtatsPage} />
            <Route path="/logs" component={LogsPage} />
            <Route path="/parametres" component={ParametresPage} />
            
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;