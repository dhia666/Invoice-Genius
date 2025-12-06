import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { storage, type Facture, type Client } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Printer } from "lucide-react";

export default function BonPreparationPage() {
  const [, params] = useRoute("/factures/:id/bp");
  const [, setLocation] = useLocation();
  
  const [facture, setFacture] = useState<Facture | null>(null);
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    if (params?.id) {
      const f = storage.getFactures().find(item => item.id === parseInt(params.id));
      if (f) {
        setFacture(f);
        const c = storage.getClients().find(client => client.id === f.id_client);
        setClient(c || null);
      }
    }
  }, [params?.id]);

  if (!facture || !client) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="bg-white min-h-screen text-black p-8 max-w-[210mm] mx-auto">
      <div className="flex justify-between items-start no-print mb-8">
        <Button variant="outline" onClick={() => setLocation(`/factures/${facture.id}`)}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Imprimer
        </Button>
      </div>

      {/* Document Header */}
      <div className="border-b-2 border-black pb-4 mb-8 flex justify-between items-end">
        <div>
           <h1 className="text-4xl font-bold uppercase tracking-widest">Norsud</h1>
           <p className="text-sm font-medium mt-2">BON DE PRÉPARATION</p>
        </div>
        <div className="text-right">
           <p className="font-mono text-xl font-bold">BP-{facture.numero}</p>
           <p>{new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Client Info */}
      <div className="mb-12 border p-6 rounded-lg bg-gray-50">
        <h3 className="text-sm uppercase tracking-wide text-gray-500 mb-2">Client</h3>
        <p className="text-xl font-bold">{client.raison_sociale || client.nom}</p>
        <p className="text-lg">{client.adresse}</p>
        <p>{client.telephone}</p>
      </div>

      {/* Table */}
      <table className="w-full border-collapse mb-12">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-4 text-sm uppercase">Désignation</th>
            <th className="text-center py-4 text-sm uppercase w-32">Quantité</th>
            <th className="text-center py-4 text-sm uppercase w-32">Contrôle</th>
          </tr>
        </thead>
        <tbody>
          {facture.lignes.map((line, idx) => {
            const livre = storage.getLivres().find(l => l.id === line.id_livre);
            return (
              <tr key={idx} className="border-b border-gray-200">
                <td className="py-4 font-medium text-lg">{livre?.titre}</td>
                <td className="py-4 text-center font-bold text-xl">{line.quantite}</td>
                <td className="py-4 text-center">
                  <div className="w-6 h-6 border-2 border-gray-300 rounded mx-auto"></div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Footer */}
      <div className="fixed bottom-8 left-0 w-full text-center text-sm text-gray-500">
        <p>Document interne - Ne pas remettre au client</p>
      </div>
    </div>
  );
}