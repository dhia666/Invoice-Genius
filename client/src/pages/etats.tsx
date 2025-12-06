import { useState, useEffect } from "react";
import { storage, type Facture } from "@/lib/storage";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileBarChart, Printer } from "lucide-react";

export default function EtatsPage() {
  const [factures, setFactures] = useState<Facture[]>([]);
  const [filteredFactures, setFilteredFactures] = useState<Facture[]>([]);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");

  useEffect(() => {
    const all = storage.getFactures();
    setFactures(all);
    setFilteredFactures(all);
  }, []);

  const handleFilter = () => {
    let res = factures;
    if (dateStart) {
      res = res.filter(f => new Date(f.date) >= new Date(dateStart));
    }
    if (dateEnd) {
      res = res.filter(f => new Date(f.date) <= new Date(dateEnd));
    }
    setFilteredFactures(res);
  };

  const totals = filteredFactures.reduce((acc, f) => ({
    ht: acc.ht + f.total_ht,
    tva: acc.tva + f.total_tva,
    timbre: acc.timbre + f.timbre,
    retenue: acc.retenue + f.total_retenue,
    ttc: acc.ttc + f.total_ttc,
    net: acc.net + f.total_apres_retenue
  }), { ht: 0, tva: 0, timbre: 0, retenue: 0, ttc: 0, net: 0 });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            <FileBarChart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-primary">États & Rapports</h1>
            <p className="text-muted-foreground">Analyse du chiffre d'affaires.</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Imprimer
        </Button>
      </div>

      <Card className="no-print">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-2">
              <Label>Date Début</Label>
              <Input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date Fin</Label>
              <Input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
            </div>
            <Button onClick={handleFilter}>Filtrer</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>État des Factures</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Date</TableHead>
                  <TableHead>Numéro</TableHead>
                  <TableHead className="text-right">Total HT</TableHead>
                  <TableHead className="text-right">TVA</TableHead>
                  <TableHead className="text-right">Timbre</TableHead>
                  <TableHead className="text-right">Retenue</TableHead>
                  <TableHead className="text-right font-bold">Total TTC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFactures.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell>{new Date(f.date).toLocaleDateString()}</TableCell>
                    <TableCell className="font-mono">{f.numero}</TableCell>
                    <TableCell className="text-right font-mono">{f.total_ht.toFixed(3)}</TableCell>
                    <TableCell className="text-right font-mono">{f.total_tva.toFixed(3)}</TableCell>
                    <TableCell className="text-right font-mono">{f.timbre.toFixed(3)}</TableCell>
                    <TableCell className="text-right font-mono text-amber-600">{f.total_retenue.toFixed(3)}</TableCell>
                    <TableCell className="text-right font-mono font-bold">{f.total_ttc.toFixed(3)}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted font-bold text-lg border-t-2 border-primary/20">
                  <TableCell colSpan={2} className="text-right">TOTAUX</TableCell>
                  <TableCell className="text-right">{totals.ht.toFixed(3)}</TableCell>
                  <TableCell className="text-right">{totals.tva.toFixed(3)}</TableCell>
                  <TableCell className="text-right">{totals.timbre.toFixed(3)}</TableCell>
                  <TableCell className="text-right">{totals.retenue.toFixed(3)}</TableCell>
                  <TableCell className="text-right text-primary">{totals.ttc.toFixed(3)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}