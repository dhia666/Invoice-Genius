import { useLocation } from "wouter";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import DocumentForm from "@/components/document-form";

export default function FactureFormPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = (data: any) => {
    try {
      const newFacture = storage.saveFacture({
        ...data,
        statut: 'brouillon'
      });
      toast({
        title: "Facture créée",
        description: `La facture #${newFacture.numero} a été enregistrée.`,
      });
      setLocation(`/factures/${newFacture.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de créer la facture.",
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Nouvelle Facture</h1>
        <p className="text-muted-foreground">Créez une nouvelle facture pour un client.</p>
      </div>

      <DocumentForm 
        type="facture" 
        onSubmit={handleSubmit}
        onCancel={() => setLocation("/factures")}
      />
    </div>
  );
}