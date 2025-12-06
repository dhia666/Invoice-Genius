import { useState, useEffect } from "react";
import { storage, type Livre } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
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
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Plus, Search, Pencil, Book, Barcode } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const livreSchema = z.object({
  id: z.number().optional(),
  titre: z.string().min(2, "Le titre est requis"),
  auteur: z.string().optional(),
  isbn: z.string().optional(),
  prix_ht: z.coerce.number().min(0, "Prix invalide"),
  actif: z.boolean().default(true),
});

export default function LivresPage() {
  const [livres, setLivres] = useState<Livre[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLivre, setEditingLivre] = useState<Livre | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof livreSchema>>({
    resolver: zodResolver(livreSchema),
    defaultValues: {
      titre: "",
      auteur: "",
      isbn: "",
      prix_ht: 0,
      actif: true,
    },
  });

  const loadLivres = () => {
    setLivres(storage.getLivres());
  };

  useEffect(() => {
    loadLivres();
  }, []);

  const filteredLivres = livres.filter(l => 
    l.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.auteur?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.isbn?.includes(searchTerm)
  );

  const onSubmit = (values: z.infer<typeof livreSchema>) => {
    try {
      storage.saveLivre({
        ...values,
        auteur: values.auteur ?? "",
        isbn: values.isbn ?? "",
      });
      toast({
        title: editingLivre ? "Livre modifié" : "Livre créé",
        description: `"${values.titre}" a été enregistré.`,
      });
      setIsDialogOpen(false);
      form.reset();
      setEditingLivre(null);
      loadLivres();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Une erreur est survenue.",
      });
    }
  };

  const handleEdit = (livre: Livre) => {
    setEditingLivre(livre);
    form.reset({
      id: livre.id,
      titre: livre.titre,
      auteur: livre.auteur,
      isbn: livre.isbn,
      prix_ht: livre.prix_ht,
      actif: livre.actif,
    });
    setIsDialogOpen(true);
  };

  const handleNew = () => {
    setEditingLivre(null);
    form.reset({
      titre: "",
      auteur: "",
      isbn: "",
      prix_ht: 0,
      actif: true,
    });
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Livres</h1>
          <p className="text-muted-foreground">Catalogue des ouvrages disponibles.</p>
        </div>
        <Button onClick={handleNew} className="shadow-lg hover:shadow-xl transition-all">
          <Plus className="w-4 h-4 mr-2" />
          Nouveau Livre
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher par titre, auteur ou ISBN..." 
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
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead className="hidden md:table-cell">Auteur</TableHead>
                  <TableHead>Prix HT</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLivres.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      Aucun livre trouvé.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLivres.map((livre) => (
                    <TableRow key={livre.id} className="group hover:bg-muted/50 transition-colors">
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{livre.id}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium flex items-center gap-2">
                           <Book className="w-4 h-4 text-primary/50" />
                           {livre.titre}
                        </div>
                        {livre.isbn && (
                          <div className="text-xs text-muted-foreground flex items-center gap-1 ml-6">
                            <Barcode className="w-3 h-3" /> {livre.isbn}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {livre.auteur || "-"}
                      </TableCell>
                      <TableCell className="font-mono font-medium">
                        {livre.prix_ht.toFixed(3)} DT
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEdit(livre)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Pencil className="w-4 h-4 text-primary" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingLivre ? "Modifier Livre" : "Nouveau Livre"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="titre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Titre de l'ouvrage <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Les Misérables" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="auteur"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Auteur</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Victor Hugo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="isbn"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ISBN</FormLabel>
                        <FormControl>
                          <Input placeholder="978-..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="prix_ht"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prix Unitaire HT (DT)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.001" min="0" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit">Enregistrer</Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}