import { useState, useEffect } from "react";
import { Link } from "wouter";
import { storage, type Facture } from "@/lib/storage";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Eye, FileText, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function FacturesListPage() {
  const [factures, setFactures] = useState<Facture[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientsMap, setClientsMap] = useState<Record<number, string>>({});

  useEffect(() => {
    setFactures(storage.getFactures().reverse());
    const clients = storage.getClients();
    const map: Record<number, string> = {};
    clients.forEach(c => map[c.id] = c.nom);
    setClientsMap(map);
  }, []);

  const filteredFactures = factures.filter(f => 
    f.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clientsMap[f.id_client]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (statut: string) => {
    switch(statut) {
      case 'brouillon': return <Badge variant="outline">Brouillon</Badge>;
      case 'validée': return <Badge className="bg-blue-500 hover:bg-blue-600">Validée</Badge>;
      case 'payée': return <Badge className="bg-green-500 hover:bg-green-600">Payée</Badge>;
      case 'annulée': return <Badge variant="destructive">Annulée</Badge>;
      default: return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Factures</h1>
          <p className="text-muted-foreground">Gestion des factures et paiements.</p>
        </div>
        <Link href="/factures/nouveau">
          <Button className="shadow-lg hover:shadow-xl transition-all">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle Facture
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher par numéro ou client..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Numéro</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead className="text-right">Total TTC</TableHead>
                  <TableHead className="text-right">Net à Payer</TableHead>
                  <TableHead className="text-center">Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFactures.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      Aucune facture trouvée.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFactures.map((f) => (
                    <TableRow key={f.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell className="font-mono font-medium">{f.numero}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(f.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{clientsMap[f.id_client] || "Inconnu"}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {f.total_ttc.toFixed(3)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium">
                        {f.total_apres_retenue.toFixed(3)} DT
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(f.statut)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/factures/${f.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Détails
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}