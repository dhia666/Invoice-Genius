import { useState, useEffect } from "react";
import { Link } from "wouter";
import { storage, type Devis } from "@/lib/storage";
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

export default function DevisListPage() {
  const [devis, setDevis] = useState<Devis[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientsMap, setClientsMap] = useState<Record<number, string>>({});

  useEffect(() => {
    setDevis(storage.getDevis().reverse());
    const clients = storage.getClients();
    const map: Record<number, string> = {};
    clients.forEach(c => map[c.id] = c.nom);
    setClientsMap(map);
  }, []);

  const filteredDevis = devis.filter(d => 
    d.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clientsMap[d.id_client]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (statut: string) => {
    switch(statut) {
      case 'brouillon': return <Badge variant="outline">Brouillon</Badge>;
      case 'validé': return <Badge className="bg-blue-500 hover:bg-blue-600">Validé</Badge>;
      case 'converti': return <Badge className="bg-green-500 hover:bg-green-600">Converti</Badge>;
      default: return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Devis</h1>
          <p className="text-muted-foreground">Gestion des devis clients.</p>
        </div>
        <Link href="/devis/nouveau">
          <Button className="shadow-lg hover:shadow-xl transition-all">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau Devis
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
                  <TableHead className="text-center">Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevis.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      Aucun devis trouvé.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDevis.map((d) => (
                    <TableRow key={d.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell className="font-mono font-medium">{d.numero}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(d.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{clientsMap[d.id_client] || "Inconnu"}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {d.total_ttc.toFixed(3)} DT
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(d.statut)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/devis/${d.id}`}>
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