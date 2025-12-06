import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { storage, type Devis, type Client } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Printer, FileCheck, ArrowRight, FileInput } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function DevisDetailPage() {
  const [, params] = useRoute("/devis/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [devis, setDevis] = useState<Devis | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    if (params?.id) {
      const d = storage.getDevis().find(item => item.id === parseInt(params.id));
      if (d) {
        setDevis(d);
        const c = storage.getClients().find(client => client.id === d.id_client);
        setClient(c || null);
      }
    }
  }, [params?.id]);

  if (!devis || !client) {
    return <div>Chargement...</div>;
  }

  const handleConvert = () => {
    try {
      const facture = storage.convertDevisToFacture(devis.id);
      toast({
        title: "Succès",
        description: `Devis converti en facture #${facture.numero}`,
      });
      setLocation(`/factures/${facture.id}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/devis")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center gap-3">
              Devis {devis.numero}
              {devis.statut === 'brouillon' && <Badge variant="outline">Brouillon</Badge>}
              {devis.statut === 'validé' && <Badge className="bg-blue-500">Validé</Badge>}
              {devis.statut === 'converti' && <Badge className="bg-green-500">Converti</Badge>}
            </h1>
            <p className="text-muted-foreground">Créé le {new Date(devis.created_at).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          {devis.statut !== 'converti' && (
            <Button onClick={handleConvert} className="shadow-lg">
              <FileCheck className="w-4 h-4 mr-2" />
              Convertir en Facture
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 print:block">
        <Card className="print:shadow-none print:border-none">
          <CardHeader className="border-b print:border-b-2">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-primary">Norsud</h2>
                <p className="text-sm text-muted-foreground">Gestion Commerciale</p>
                <p className="text-sm">Tunis, Tunisie</p>
              </div>
              <div className="text-right space-y-1">
                <h3 className="text-xl font-bold">{client.raison_sociale || client.nom}</h3>
                <p className="text-sm">{client.adresse}</p>
                <p className="text-sm">{client.telephone}</p>
                <p className="text-sm">{client.email}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-8">
             <div className="flex justify-between items-center bg-muted/30 p-4 rounded print:bg-transparent print:p-0">
               <div>
                 <p className="text-sm font-medium text-muted-foreground">Date du devis</p>
                 <p className="text-lg">{new Date(devis.date).toLocaleDateString()}</p>
               </div>
               <div className="text-right">
                 <p className="text-sm font-medium text-muted-foreground">Référence</p>
                 <p className="text-lg font-mono font-bold">{devis.numero}</p>
               </div>
             </div>

             <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50%]">Désignation</TableHead>
                  <TableHead className="text-right">Prix U. HT</TableHead>
                  <TableHead className="text-center">Qté</TableHead>
                  <TableHead className="text-right">Total HT</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {devis.lignes.map((ligne, idx) => {
                  const livre = storage.getLivres().find(l => l.id === ligne.id_livre);
                  return (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {livre?.titre || `Article #${ligne.id_livre}`}
                      </TableCell>
                      <TableCell className="text-right font-mono">{ligne.prix_unitaire_ht.toFixed(3)}</TableCell>
                      <TableCell className="text-center font-mono">{ligne.quantite}</TableCell>
                      <TableCell className="text-right font-mono">{ligne.total_ht.toFixed(3)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
             </Table>

             <div className="flex justify-end">
               <div className="w-1/2 md:w-1/3 space-y-2">
                 <div className="flex justify-between text-sm">
                   <span>Total HT</span>
                   <span className="font-mono">{devis.total_ht.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>TVA</span>
                   <span className="font-mono">{devis.total_tva.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>Timbre</span>
                   <span className="font-mono">{devis.timbre.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between font-bold text-lg border-t pt-2">
                   <span>Total TTC</span>
                   <span>{devis.total_ttc.toFixed(3)} DT</span>
                 </div>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}