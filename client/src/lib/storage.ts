import { z } from "zod";

// --- Types ---

export interface User {
  username: string;
  isAdmin: boolean;
}

export interface Client {
  id: number;
  nom: string;
  raison_sociale: string;
  adresse: string;
  telephone: string;
  email: string;
  retenue: number; // percentage
  actif: boolean;
  created_at: string;
}

export interface Livre {
  id: number;
  isbn: string;
  titre: string;
  auteur: string;
  prix_ht: number;
  actif: boolean;
  created_at: string;
}

export interface Ligne {
  id_livre: number;
  quantite: number;
  prix_unitaire_ht: number;
  total_ht: number;
}

export interface Devis {
  id: number;
  numero: string;
  id_client: number;
  date: string;
  statut: 'brouillon' | 'validé' | 'converti';
  lignes: Ligne[];
  total_ht: number;
  total_tva: number;
  timbre: number;
  total_ttc: number;
  created_at: string;
}

export interface Facture {
  id: number;
  numero: string;
  id_client: number;
  date: string;
  statut: 'brouillon' | 'validée' | 'payée' | 'annulée';
  lignes: Ligne[];
  total_ht: number;
  total_tva: number;
  timbre: number;
  total_retenue: number;
  total_ttc: number;
  total_apres_retenue: number;
  created_at: string;
  id_devis_source?: number;
}

export interface Avoir {
  id: number;
  numero: string;
  id_facture_source: number;
  id_client: number;
  date: string;
  statut: 'brouillon' | 'validé';
  lignes: Ligne[];
  total_ht: number;
  total_tva: number;
  timbre: number; // Usually 0 or negative on credit notes depending on local laws, but keeping simple
  total_retenue: number;
  total_ttc: number;
  total_apres_retenue: number;
  created_at: string;
}

export interface Parametres {
  tva: number;
  timbre: number;
}

export interface Log {
  id: number;
  type: string;
  entite: string;
  entite_id: number;
  description: string;
  username: string;
  timestamp: string;
}

// --- Storage Class ---

const STORAGE_KEYS = {
  USER: 'norsud_user',
  CLIENTS: 'norsud_clients',
  LIVRES: 'norsud_livres',
  DEVIS: 'norsud_devis',
  FACTURES: 'norsud_factures',
  AVOIRS: 'norsud_avoirs',
  PARAMETRES: 'norsud_params',
  LOGS: 'norsud_logs',
};

class MockStorage {
  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(STORAGE_KEYS.PARAMETRES)) {
      this.saveParams({ tva: 19, timbre: 1.0 });
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LIVRES)) {
      localStorage.setItem(STORAGE_KEYS.LIVRES, JSON.stringify([]));
    }
  }

  // Auth
  login(username: string): boolean {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ username, isAdmin: true }));
    return true;
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }

  getUser(): User | null {
    const u = localStorage.getItem(STORAGE_KEYS.USER);
    return u ? JSON.parse(u) : null;
  }

  // Generic Getters
  private getList<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private saveList<T>(key: string, list: T[]) {
    localStorage.setItem(key, JSON.stringify(list));
  }

  // Params
  getParams(): Parametres {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PARAMETRES) || '{"tva":19, "timbre":1}');
  }

  saveParams(params: Parametres) {
    localStorage.setItem(STORAGE_KEYS.PARAMETRES, JSON.stringify(params));
    this.logAction('UPDATE', 'Paramètres', 0, `TVA: ${params.tva}%, Timbre: ${params.timbre}DT`);
  }

  // Clients
  getClients(): Client[] { return this.getList<Client>(STORAGE_KEYS.CLIENTS); }
  
  saveClient(client: Omit<Client, 'id' | 'created_at'> & { id?: number }) {
    const list = this.getClients();
    if (client.id) {
      const index = list.findIndex(c => c.id === client.id);
      if (index !== -1) {
        list[index] = { ...list[index], ...client };
        this.saveList(STORAGE_KEYS.CLIENTS, list);
        this.logAction('UPDATE', 'Client', client.id, `Mise à jour client: ${client.nom}`);
        return list[index];
      }
    }
    const newId = (Math.max(0, ...list.map(c => c.id)) || 0) + 1;
    const newClient: Client = { 
      ...client, 
      id: newId, 
      created_at: new Date().toISOString(),
      actif: true 
    };
    list.push(newClient);
    this.saveList(STORAGE_KEYS.CLIENTS, list);
    this.logAction('CREATE', 'Client', newId, `Nouveau client: ${client.nom}`);
    return newClient;
  }

  // Livres
  getLivres(): Livre[] { return this.getList<Livre>(STORAGE_KEYS.LIVRES); }

  saveLivre(livre: Omit<Livre, 'id' | 'created_at'> & { id?: number }) {
    const list = this.getLivres();
    if (livre.id) {
      const index = list.findIndex(l => l.id === livre.id);
      if (index !== -1) {
        list[index] = { ...list[index], ...livre };
        this.saveList(STORAGE_KEYS.LIVRES, list);
        this.logAction('UPDATE', 'Livre', livre.id, `Mise à jour livre: ${livre.titre}`);
        return list[index];
      }
    }
    const newId = (Math.max(0, ...list.map(l => l.id)) || 0) + 1;
    const newLivre: Livre = {
      ...livre,
      id: newId,
      created_at: new Date().toISOString(),
      actif: true
    };
    list.push(newLivre);
    this.saveList(STORAGE_KEYS.LIVRES, list);
    this.logAction('CREATE', 'Livre', newId, `Nouveau livre: ${livre.titre}`);
    return newLivre;
  }

  // Devis
  getDevis(): Devis[] { return this.getList<Devis>(STORAGE_KEYS.DEVIS); }

  saveDevis(devis: Omit<Devis, 'id' | 'created_at' | 'numero'> & { id?: number }) {
    const list = this.getDevis();
    if (devis.id) {
      const index = list.findIndex(d => d.id === devis.id);
      if (index !== -1) {
        list[index] = { ...list[index], ...devis };
        this.saveList(STORAGE_KEYS.DEVIS, list);
        this.logAction('UPDATE', 'Devis', devis.id, `Mise à jour devis #${list[index].numero}`);
        return list[index];
      }
    }
    const newId = (Math.max(0, ...list.map(d => d.id)) || 0) + 1;
    const year = new Date().getFullYear();
    const numero = `D-${year}-${String(newId).padStart(4, '0')}`;
    const newDevis: Devis = {
      ...devis,
      id: newId,
      numero,
      created_at: new Date().toISOString()
    };
    list.push(newDevis);
    this.saveList(STORAGE_KEYS.DEVIS, list);
    this.logAction('CREATE', 'Devis', newId, `Création devis #${numero}`);
    return newDevis;
  }

  // Factures
  getFactures(): Facture[] { return this.getList<Facture>(STORAGE_KEYS.FACTURES); }

  saveFacture(facture: Omit<Facture, 'id' | 'created_at' | 'numero'> & { id?: number }) {
    const list = this.getFactures();
    if (facture.id) {
      const index = list.findIndex(f => f.id === facture.id);
      if (index !== -1) {
        list[index] = { ...list[index], ...facture };
        this.saveList(STORAGE_KEYS.FACTURES, list);
        this.logAction('UPDATE', 'Facture', facture.id, `Mise à jour facture #${list[index].numero} (Statut: ${facture.statut})`);
        return list[index];
      }
    }
    const newId = (Math.max(0, ...list.map(f => f.id)) || 0) + 1;
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const numero = `F-${year}${month}-${String(newId).padStart(4, '0')}`;
    
    const newFacture: Facture = {
      ...facture,
      id: newId,
      numero,
      created_at: new Date().toISOString()
    };
    list.push(newFacture);
    this.saveList(STORAGE_KEYS.FACTURES, list);
    this.logAction('CREATE', 'Facture', newId, `Création facture #${numero}`);
    return newFacture;
  }

  convertDevisToFacture(id_devis: number): Facture {
    const devisList = this.getDevis();
    const devisIndex = devisList.findIndex(d => d.id === id_devis);
    if (devisIndex === -1) throw new Error("Devis introuvable");
    
    const devis = devisList[devisIndex];
    if (devis.statut === 'converti') throw new Error("Devis déjà converti");

    // Get client for retenue calculation
    const client = this.getClients().find(c => c.id === devis.id_client);
    const retenuePct = client?.retenue || 0;
    const total_retenue = devis.total_ht * (retenuePct / 100);
    const total_apres_retenue = devis.total_ttc - total_retenue;

    // Create Facture
    const facture = this.saveFacture({
      id_client: devis.id_client,
      date: new Date().toISOString(),
      statut: 'brouillon',
      lignes: devis.lignes,
      total_ht: devis.total_ht,
      total_tva: devis.total_tva,
      timbre: devis.timbre,
      total_retenue,
      total_ttc: devis.total_ttc,
      total_apres_retenue,
      id_devis_source: devis.id,
    });

    // Update Devis
    devisList[devisIndex].statut = 'converti';
    this.saveList(STORAGE_KEYS.DEVIS, devisList);

    return facture;
  }

  // Avoirs
  getAvoirs(): Avoir[] { return this.getList<Avoir>(STORAGE_KEYS.AVOIRS); }
  
  saveAvoir(avoir: Omit<Avoir, 'id' | 'created_at' | 'numero'> & { id?: number }) {
    const list = this.getAvoirs();
    // Similar logic for ID and saving...
    const newId = (Math.max(0, ...list.map(a => a.id)) || 0) + 1;
    const year = new Date().getFullYear();
    const numero = `AV-${year}-${String(newId).padStart(4, '0')}`;
    
    const newAvoir: Avoir = {
      ...avoir,
      id: newId,
      numero,
      created_at: new Date().toISOString()
    };
    list.push(newAvoir);
    this.saveList(STORAGE_KEYS.AVOIRS, list);
    this.logAction('CREATE', 'Avoir', newId, `Création avoir #${numero} sur facture ID ${avoir.id_facture_source}`);
    return newAvoir;
  }

  // Logs
  getLogs(): Log[] { return this.getList<Log>(STORAGE_KEYS.LOGS).reverse(); } // Newest first

  private logAction(type: string, entite: string, entite_id: number, description: string) {
    const logs = this.getList<Log>(STORAGE_KEYS.LOGS);
    const user = this.getUser();
    logs.push({
      id: logs.length + 1,
      type,
      entite,
      entite_id,
      description,
      username: user?.username || 'system',
      timestamp: new Date().toISOString()
    });
    // Keep last 100 logs
    if (logs.length > 100) logs.shift();
    this.saveList(STORAGE_KEYS.LOGS, logs);
  }

  // Dashboard Stats
  getStats() {
    const factures = this.getFactures();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const facturesThisMonth = factures.filter(f => {
      const d = new Date(f.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear && f.statut !== 'annulée';
    });

    return {
      totalClients: this.getClients().length,
      totalLivres: this.getLivres().length,
      caMensuel: facturesThisMonth.reduce((acc, f) => acc + f.total_ht, 0),
      facturesEnAttente: factures.filter(f => f.statut === 'brouillon' || f.statut === 'validée').length
    };
  }
}

export const storage = new MockStorage();
