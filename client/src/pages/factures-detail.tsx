import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { storage, type Facture, type Client } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Printer, Box, CheckCircle, CreditCard, XCircle, Undo2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function FactureDetailPage() {
  const [, params] = useRoute("/factures/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [facture, setFacture] = useState<Facture | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  const loadData = () => {
    if (params?.id) {
      const f = storage.getFactures().find(item => item.id === parseInt(params.id));
      if (f) {
        setFacture(f);
        const c = storage.getClients().find(client => client.id === f.id_client);
        setClient(c || null);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [params?.id]);

  if (!facture || !client) {
    return <div>Chargement...</div>;
  }

  const handleStatusChange = (newStatus: Facture['statut']) => {
    storage.saveFacture({ ...facture, statut: newStatus });
    toast({ title: "Statut mis à jour", description: `Facture marquée comme ${newStatus}` });
    loadData();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/factures")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary flex items-center gap-3">
              Facture {facture.numero}
              {facture.statut === 'brouillon' && <Badge variant="outline">Brouillon</Badge>}
              {facture.statut === 'validée' && <Badge className="bg-blue-500">Validée</Badge>}
              {facture.statut === 'payée' && <Badge className="bg-green-500">Payée</Badge>}
              {facture.statut === 'annulée' && <Badge variant="destructive">Annulée</Badge>}
            </h1>
            <p className="text-muted-foreground">Créée le {new Date(facture.created_at).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {/* BP Trigger */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Box className="w-4 h-4 mr-2" />
                Bon de Préparation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[800px] h-[80vh] overflow-auto">
               <div className="p-8">
                 <div className="text-center mb-8">
                   <h2 className="text-2xl font-bold uppercase tracking-widest border-b pb-4">Bon de Préparation</h2>
                   <p className="mt-2 text-muted-foreground">Pour la Facture {facture.numero}</p>
                 </div>
                 <div className="mb-8 p-4 bg-muted/20 rounded">
                    <h3 className="font-bold">{client.raison_sociale || client.nom}</h3>
                    <p>{client.adresse}</p>
                 </div>
                 <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Livre</TableHead>
                        <TableHead className="text-center">Quantité</TableHead>
                        <TableHead className="text-center">Vérification</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {facture.lignes.map((line, idx) => {
                        const livre = storage.getLivres().find(l => l.id === line.id_livre);
                        return (
                          <TableRow key={idx}>
                             <TableCell>{livre?.titre}</TableCell>
                             <TableCell className="text-center font-bold text-lg">{line.quantite}</TableCell>
                             <TableCell className="text-center"><div className="w-6 h-6 border rounded mx-auto"></div></TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                 </Table>
                 <div className="mt-8 text-center no-print">
                   <Button onClick={() => window.print()}>Imprimer</Button>
                 </div>
               </div>
            </DialogContent>
          </Dialog>

          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" />
            Imprimer
          </Button>
          
          {facture.statut === 'brouillon' && (
            <Button onClick={() => handleStatusChange('validée')} className="bg-blue-600 hover:bg-blue-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              Valider
            </Button>
          )}
          {facture.statut === 'validée' && (
            <Button onClick={() => handleStatusChange('payée')} className="bg-green-600 hover:bg-green-700">
              <CreditCard className="w-4 h-4 mr-2" />
              Marquer Payée
            </Button>
          )}
          {facture.statut !== 'payée' && facture.statut !== 'annulée' && (
             <Button variant="destructive" onClick={() => handleStatusChange('annulée')}>
               <XCircle className="w-4 h-4 mr-2" />
               Annuler
             </Button>
          )}
          {facture.statut !== 'payée' && facture.statut !== 'annulée' && (
            <Button variant="outline">
              <Undo2 className="w-4 h-4 mr-2" />
              Créer Avoir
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
                <p className="text-sm">Matricule Fiscale: 0000000/A/M/000</p>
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
                 <p className="text-sm font-medium text-muted-foreground">Date de facture</p>
                 <p className="text-lg">{new Date(facture.date).toLocaleDateString()}</p>
               </div>
               <div className="text-right">
                 <p className="text-sm font-medium text-muted-foreground">Numéro de facture</p>
                 <p className="text-lg font-mono font-bold">{facture.numero}</p>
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
                {facture.lignes.map((ligne, idx) => {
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
                   <span className="font-mono">{facture.total_ht.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>TVA</span>
                   <span className="font-mono">{facture.total_tva.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>Timbre</span>
                   <span className="font-mono">{facture.timbre.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between font-bold text-lg border-t pt-2">
                   <span>Total TTC</span>
                   <span>{facture.total_ttc.toFixed(3)} DT</span>
                 </div>
                 
                 {facture.total_retenue > 0 && (
                    <>
                      <div className="flex justify-between text-sm text-amber-700">
                        <span>Retenue à la source</span>
                        <span className="font-mono">-{facture.total_retenue.toFixed(3)} DT</span>
                      </div>
                      <div className="flex justify-between font-bold text-xl border-t border-dashed pt-2 text-primary">
                        <span>Net à Payer</span>
                        <span>{facture.total_apres_retenue.toFixed(3)} DT</span>
                      </div>
                    </>
                 )}
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}