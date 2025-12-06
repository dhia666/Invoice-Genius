import { useLocation } from "wouter";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import DocumentForm from "@/components/document-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DevisFormPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = (data: any) => {
    try {
      const newDevis = storage.saveDevis({
        ...data,
        statut: 'brouillon'
      });
      toast({
        title: "Devis créé",
        description: `Le devis #${newDevis.numero} a été enregistré.`,
      });
      setLocation(`/devis/${newDevis.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de créer le devis.",
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Nouveau Devis</h1>
        <p className="text-muted-foreground">Créez un nouveau devis pour un client.</p>
      </div>

      <DocumentForm 
        type="devis" 
        onSubmit={handleSubmit}
        onCancel={() => setLocation("/devis")}
      />
    </div>
  );
}