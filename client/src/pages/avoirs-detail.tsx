import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { storage, type Avoir, type Client } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Printer } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function AvoirDetailPage() {
  const [, params] = useRoute("/avoirs/:id");
  const [, setLocation] = useLocation();
  
  const [avoir, setAvoir] = useState<Avoir | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    if (params?.id) {
      const a = storage.getAvoirs().find(item => item.id === parseInt(params.id));
      if (a) {
        setAvoir(a);
        const c = storage.getClients().find(client => client.id === a.id_client);
        setClient(c || null);
      }
    }
  }, [params?.id]);

  if (!avoir || !client) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/avoirs")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-destructive flex items-center gap-3">
              Avoir {avoir.numero}
              <Badge variant="destructive">Validé</Badge>
            </h1>
            <p className="text-muted-foreground">Sur Facture #{avoir.id_facture_source}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Imprimer
        </Button>
      </div>

      <div className="grid gap-6 print:block">
        <Card className="print:shadow-none print:border-none border-destructive/20">
          <CardHeader className="border-b print:border-b-2">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-destructive">AVOIR / CREDIT NOTE</h2>
                <p className="text-sm text-muted-foreground">Norsud Gestion Commerciale</p>
                <p className="text-sm">Tunis, Tunisie</p>
              </div>
              <div className="text-right space-y-1">
                <h3 className="text-xl font-bold">{client.raison_sociale || client.nom}</h3>
                <p className="text-sm">{client.adresse}</p>
                <p className="text-sm">{client.telephone}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-8">
             <div className="flex justify-between items-center bg-destructive/10 p-4 rounded print:bg-transparent print:p-0">
               <div>
                 <p className="text-sm font-medium text-destructive">Date de l'avoir</p>
                 <p className="text-lg">{new Date(avoir.date).toLocaleDateString()}</p>
               </div>
               <div className="text-right">
                 <p className="text-sm font-medium text-destructive">Numéro</p>
                 <p className="text-lg font-mono font-bold">{avoir.numero}</p>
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
                {avoir.lignes.map((ligne, idx) => {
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
               <div className="w-1/2 md:w-1/3 space-y-2 text-destructive">
                 <div className="flex justify-between text-sm">
                   <span>Total HT</span>
                   <span className="font-mono">-{avoir.total_ht.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>TVA</span>
                   <span className="font-mono">-{avoir.total_tva.toFixed(3)} DT</span>
                 </div>
                 <div className="flex justify-between font-bold text-lg border-t pt-2">
                   <span>Total Avoir TTC</span>
                   <span>-{avoir.total_ttc.toFixed(3)} DT</span>
                 </div>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}