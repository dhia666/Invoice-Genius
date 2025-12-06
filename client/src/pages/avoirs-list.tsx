import { useState, useEffect } from "react";
import { Link } from "wouter";
import { storage, type Avoir } from "@/lib/storage";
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
import { Plus, Search, Eye, Undo2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AvoirsListPage() {
  const [avoirs, setAvoirs] = useState<Avoir[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientsMap, setClientsMap] = useState<Record<number, string>>({});

  useEffect(() => {
    setAvoirs(storage.getAvoirs().reverse());
    const clients = storage.getClients();
    const map: Record<number, string> = {};
    clients.forEach(c => map[c.id] = c.nom);
    setClientsMap(map);
  }, []);

  const filteredAvoirs = avoirs.filter(a => 
    a.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
    clientsMap[a.id_client]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Avoirs</h1>
          <p className="text-muted-foreground">Notes de crédit et retours.</p>
        </div>
        <Link href="/avoirs/nouveau">
          <Button className="shadow-lg hover:shadow-xl transition-all" variant="destructive">
            <Plus className="w-4 h-4 mr-2" />
            Nouvel Avoir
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
                  <TableHead>Source</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead className="text-right">Total TTC</TableHead>
                  <TableHead className="text-center">Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAvoirs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      Aucun avoir trouvé.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAvoirs.map((a) => (
                    <TableRow key={a.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell className="font-mono font-medium">{a.numero}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">Facture #{a.id_facture_source}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(a.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{clientsMap[a.id_client] || "Inconnu"}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium text-destructive">
                        -{a.total_ttc.toFixed(3)} DT
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{a.statut}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/avoirs/${a.id}`}>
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