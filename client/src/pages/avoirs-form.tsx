import { useLocation } from "wouter";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import DocumentForm from "@/components/document-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";

export default function AvoirFormPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [sourceFactureId, setSourceFactureId] = useState<string>("");
  const [initialData, setInitialData] = useState<any>(null);

  const handleSearchFacture = () => {
    const facture = storage.getFactures().find(f => f.numero === sourceFactureId || f.id.toString() === sourceFactureId);
    if (!facture) {
      toast({ variant: "destructive", title: "Introuvable", description: "Facture non trouvée." });
      return;
    }
    if (facture.statut === 'payée') {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de créer un avoir sur une facture payée." });
      return;
    }
    
    // Pre-fill data from facture
    setInitialData({
      id_client: facture.id_client,
      lignes: facture.lignes, // In real app, might want to let user select which lines to refund
      source_id: facture.id
    });
  };

  const handleSubmit = (data: any) => {
    try {
      const newAvoir = storage.saveAvoir({
        ...data,
        id_facture_source: initialData.source_id,
        statut: 'validé' // Auto validate for now
      });
      toast({
        title: "Avoir créé",
        description: `L'avoir #${newAvoir.numero} a été enregistré.`,
      });
      setLocation(`/avoirs/${newAvoir.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de créer l'avoir.",
      });
    }
  };

  if (!initialData) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
         <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Nouvel Avoir</h1>
          <p className="text-muted-foreground">Veuillez d'abord identifier la facture source.</p>
        </div>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Rechercher Facture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="Numéro de facture (ex: F-2023...)" 
                value={sourceFactureId}
                onChange={(e) => setSourceFactureId(e.target.value)}
              />
              <Button onClick={handleSearchFacture}>
                <Search className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Note: Un avoir ne peut être créé que sur une facture non payée.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Nouvel Avoir</h1>
        <p className="text-muted-foreground">Sur Facture source #{sourceFactureId}</p>
      </div>

      <DocumentForm 
        type="avoir" 
        initialData={initialData}
        onSubmit={handleSubmit}
        onCancel={() => setInitialData(null)}
      />
    </div>
  );
}