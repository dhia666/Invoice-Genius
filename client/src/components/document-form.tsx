import { useState, useEffect } from "react";
import { storage, type Client, type Livre, type Ligne, type Parametres } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus, Calculator, User, Calendar } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface DocumentFormProps {
  type: 'devis' | 'facture' | 'avoir';
  initialData?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function DocumentForm({ type, initialData, onSubmit, onCancel }: DocumentFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [livres, setLivres] = useState<Livre[]>([]);
  const [params, setParams] = useState<Parametres>({ tva: 19, timbre: 1 });
  
  const [selectedClientId, setSelectedClientId] = useState<number | null>(initialData?.id_client || null);
  const [date, setDate] = useState<string>(initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  
  const [lines, setLines] = useState<Ligne[]>(initialData?.lignes || []);
  const [newLineBookId, setNewLineBookId] = useState<string>("");
  const [newLineQty, setNewLineQty] = useState<number>(1);

  const { toast } = useToast();

  useEffect(() => {
    setClients(storage.getClients().filter(c => c.actif));
    setLivres(storage.getLivres().filter(l => l.actif));
    setParams(storage.getParams());
  }, []);

  const handleAddLine = () => {
    if (!newLineBookId) return;
    const book = livres.find(l => l.id.toString() === newLineBookId);
    if (!book) return;

    const newLine: Ligne = {
      id_livre: book.id,
      quantite: newLineQty,
      prix_unitaire_ht: book.prix_ht,
      total_ht: book.prix_ht * newLineQty
    };

    setLines([...lines, newLine]);
    setNewLineBookId("");
    setNewLineQty(1);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const selectedClient = clients.find(c => c.id === selectedClientId);

  // Totals Calculation
  const total_ht = lines.reduce((acc, l) => acc + l.total_ht, 0);
  const total_tva = total_ht * (params.tva / 100);
  const timbre = params.timbre;
  const total_ttc = total_ht + total_tva + timbre;
  
  const retenue_pct = selectedClient?.retenue || 0;
  const total_retenue = type === 'facture' || type === 'avoir' ? total_ht * (retenue_pct / 100) : 0;
  const total_apres_retenue = total_ttc - total_retenue;

  const handleSubmit = () => {
    if (!selectedClientId) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez sélectionner un client" });
      return;
    }
    if (lines.length === 0) {
      toast({ variant: "destructive", title: "Erreur", description: "Veuillez ajouter au moins une ligne" });
      return;
    }

    onSubmit({
      id_client: selectedClientId,
      date: new Date(date).toISOString(),
      lignes: lines,
      total_ht,
      total_tva,
      timbre,
      total_ttc,
      // Include these even for devis, though they might be ignored/0
      total_retenue,
      total_apres_retenue
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label>Client</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between",
                      !selectedClientId && "text-muted-foreground"
                    )}
                  >
                    {selectedClientId
                      ? clients.find((c) => c.id === selectedClientId)?.nom
                      : "Sélectionner un client..."}
                    <User className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Rechercher client..." />
                    <CommandList>
                      <CommandEmpty>Aucun client trouvé.</CommandEmpty>
                      <CommandGroup>
                        {clients.map((client) => (
                          <CommandItem
                            key={client.id}
                            value={client.nom}
                            onSelect={() => setSelectedClientId(client.id)}
                          >
                            {client.nom}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedClient && (
                <div className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                  <p>{selectedClient.raison_sociale}</p>
                  <p>{selectedClient.adresse}</p>
                  {selectedClient.retenue > 0 && (
                    <p className="text-amber-600 font-medium">Retenue à la source: {selectedClient.retenue}%</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <div className="flex">
                <Input 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                />
              </div>
            </div>
            <div className="space-y-2">
               <Label>Paramètres Fiscaux</Label>
               <div className="grid grid-cols-2 gap-4 text-sm">
                 <div className="bg-muted/50 p-2 rounded flex justify-between">
                   <span>TVA:</span>
                   <span className="font-mono">{params.tva}%</span>
                 </div>
                 <div className="bg-muted/50 p-2 rounded flex justify-between">
                   <span>Timbre:</span>
                   <span className="font-mono">{params.timbre} DT</span>
                 </div>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lines */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-2 min-w-[200px]">
              <Label>Ajouter un ouvrage</Label>
              <Select value={newLineBookId} onValueChange={setNewLineBookId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un livre..." />
                </SelectTrigger>
                <SelectContent>
                  {livres.map((l) => (
                    <SelectItem key={l.id} value={l.id.toString()}>
                      {l.titre} ({l.prix_ht.toFixed(3)} DT)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-24 space-y-2">
              <Label>Qté</Label>
              <Input 
                type="number" 
                min="1" 
                value={newLineQty} 
                onChange={(e) => setNewLineQty(parseInt(e.target.value) || 1)} 
              />
            </div>
            <Button onClick={handleAddLine} disabled={!newLineBookId}>
              <Plus className="w-4 h-4 mr-2" /> Ajouter
            </Button>
          </div>

          <div className="rounded-md border mt-4">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Livre</TableHead>
                  <TableHead className="w-[100px] text-right">Prix U. HT</TableHead>
                  <TableHead className="w-[80px] text-center">Qté</TableHead>
                  <TableHead className="w-[120px] text-right">Total HT</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Aucune ligne ajoutée.
                    </TableCell>
                  </TableRow>
                ) : (
                  lines.map((line, idx) => {
                    const book = livres.find(l => l.id === line.id_livre);
                    return (
                      <TableRow key={idx}>
                        <TableCell>{book?.titre || `Livre #${line.id_livre}`}</TableCell>
                        <TableCell className="text-right font-mono">{line.prix_unitaire_ht.toFixed(3)}</TableCell>
                        <TableCell className="text-center font-mono">{line.quantite}</TableCell>
                        <TableCell className="text-right font-mono font-medium">{line.total_ht.toFixed(3)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => removeLine(idx)} className="text-destructive hover:bg-destructive/10">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Totals */}
      <div className="flex justify-end">
        <Card className="w-full md:w-1/3 bg-muted/30">
          <CardContent className="pt-6 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total HT</span>
              <span className="font-mono">{total_ht.toFixed(3)} DT</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">TVA ({params.tva}%)</span>
              <span className="font-mono">{total_tva.toFixed(3)} DT</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Timbre Fiscal</span>
              <span className="font-mono">{timbre.toFixed(3)} DT</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Total TTC</span>
              <span>{total_ttc.toFixed(3)} DT</span>
            </div>
            
            {(type === 'facture' || type === 'avoir') && retenue_pct > 0 && (
              <>
                <div className="flex justify-between text-sm text-amber-700">
                  <span>Retenue Source ({retenue_pct}%)</span>
                  <span className="font-mono">-{total_retenue.toFixed(3)} DT</span>
                </div>
                <div className="border-t border-dashed pt-2 flex justify-between font-bold text-xl text-primary">
                  <span>Net à Payer</span>
                  <span>{total_apres_retenue.toFixed(3)} DT</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4 pb-8">
        <Button variant="outline" onClick={onCancel}>Annuler</Button>
        <Button onClick={handleSubmit} size="lg" className="shadow-lg">
          {type === 'devis' ? 'Créer le Devis' : type === 'facture' ? 'Créer la Facture' : 'Créer l\'Avoir'}
        </Button>
      </div>
    </div>
  );
}