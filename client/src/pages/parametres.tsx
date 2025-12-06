import { useState, useEffect } from "react";
import { storage, type Parametres } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Save, Settings } from "lucide-react";

export default function ParametresPage() {
  const [params, setParams] = useState<Parametres>({ tva: 19, timbre: 1 });
  const { toast } = useToast();

  useEffect(() => {
    setParams(storage.getParams());
  }, []);

  const handleSave = () => {
    storage.saveParams(params);
    toast({
      title: "Paramètres enregistrés",
      description: "Les taux fiscaux ont été mis à jour.",
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-full text-primary">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Paramètres</h1>
          <p className="text-muted-foreground">Configuration globale de l'application.</p>
        </div>
      </div>

      <div className="grid gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Paramètres Fiscaux</CardTitle>
            <CardDescription>
              Ces valeurs seront appliquées par défaut à tous les nouveaux documents.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="tva">Taux de TVA (%)</Label>
              <Input
                id="tva"
                type="number"
                step="0.1"
                value={params.tva}
                onChange={(e) => setParams({ ...params, tva: parseFloat(e.target.value) || 0 })}
              />
              <p className="text-xs text-muted-foreground">Par défaut: 19%</p>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="timbre">Timbre Fiscal (DT)</Label>
              <Input
                id="timbre"
                type="number"
                step="0.1"
                value={params.timbre}
                onChange={(e) => setParams({ ...params, timbre: parseFloat(e.target.value) || 0 })}
              />
              <p className="text-xs text-muted-foreground">Montant fixe ajouté aux factures. Par défaut: 1.000 DT</p>
            </div>

            <Button onClick={handleSave} className="w-full sm:w-auto">
              <Save className="w-4 h-4 mr-2" />
              Enregistrer les modifications
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Importation de Données</CardTitle>
            <CardDescription>
              Importez vos anciennes transactions depuis un fichier CSV.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground hover:bg-muted/50 transition-colors cursor-pointer">
                <p>Glissez-déposez votre fichier CSV ici ou cliquez pour parcourir</p>
                <p className="text-xs mt-2">(Fonctionnalité simulée dans cette version)</p>
              </div>
              <Button variant="secondary" className="w-full" onClick={() => toast({ title: "Info", description: "L'importation réelle nécessite un backend Python." })}>
                Lancer l'importation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}