import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const StatusBadge = ({ statut }) => {
  const map = {
    en_attente: { cls: 'badge-pending', label: 'En attente' },
    valide:     { cls: 'badge-valid',   label: 'Validé' },
    refuse:     { cls: 'badge-refused', label: 'Refusé' },
    actif:      { cls: 'badge-valid',   label: 'Actif' },
    suspendu:   { cls: 'badge-refused', label: 'Suspendu' },
  };
  const s = map[statut] || map.en_attente;
  return <span className={`${s.cls} px-3 py-1 rounded-full text-xs`}>{s.label}</span>;
};

export default function AdminPage() {
  const { admin, logout, API } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [affiliates, setAffiliates] = useState([]);
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [saleFilter, setSaleFilter] = useState('');
  const [loading, setLoading] = useState(false);

  // New sale form
  const [newSale, setNewSale] = useState({ nom_client: '', produit: '', montant: '', code_affilie: '' });
  const [showSaleForm, setShowSaleForm] = useState(false);

  // Edit gains modal
  const [editGains, setEditGains] = useState(null);

  useEffect(() => {
    if (!admin) { navigate('/admin/login'); return; }
    loadDashboard();
    loadAffiliates();
    loadSales();
  }, []); // eslint-disable-line

  const loadDashboard = async () => {
    try {
      const { data } = await API.get('/admin/dashboard');
      setStats(data.stats);
    } catch {}
  };

  const loadAffiliates = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const { data } = await API.get(`/admin/affiliates${params}`);
      setAffiliates(data.affiliates || []);
    } catch {}
    setLoading(false);
  }, [API, search]);

  const loadSales = useCallback(async () => {
    try {
      const params = saleFilter ? `?statut=${saleFilter}` : '';
      const { data } = await API.get(`/admin/sales${params}`);
      setSales(data.sales || []);
    } catch {}
  }, [API, saleFilter]);

  useEffect(() => { loadAffiliates(); }, [search]); // eslint-disable-line
  useEffect(() => { loadSales(); }, [saleFilter]); // eslint-disable-line

  const updateSaleStatus = async (id, statut) => {
    try {
      const { data } = await API.patch(`/admin/sales/${id}/status`, { statut });
      toast.success(data.message, { className: 'toast-luxury' });
      loadSales();
      loadDashboard();
      loadAffiliates();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur', { className: 'toast-luxury' });
    }
  };

  const deleteAffiliate = async (id, name) => {
    if (!window.confirm(`Supprimer ${name} ? Cette action est irréversible.`)) return;
    try {
      await API.delete(`/admin/affiliates/${id}`);
      toast.success('Affilié supprimé', { className: 'toast-luxury' });
      loadAffiliates();
      loadDashboard();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur', { className: 'toast-luxury' });
    }
  };

  const toggleAffiliateStatus = async (aff) => {
    const newStatus = aff.statut === 'actif' ? 'suspendu' : 'actif';
    try {
      await API.patch(`/admin/affiliates/${aff.id}/status`, { statut: newStatus });
      toast.success(`Compte ${newStatus === 'actif' ? 'activé' : 'suspendu'}`, { className: 'toast-luxury' });
      loadAffiliates();
    } catch {}
  };

  const submitNewSale = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/sales', newSale);
      toast.success('Vente ajoutée', { className: 'toast-luxury' });
      setNewSale({ nom_client: '', produit: '', montant: '', code_affilie: '' });
      setShowSaleForm(false);
      loadSales();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur', { className: 'toast-luxury' });
    }
  };

  const saveGains = async () => {
    try {
      await API.patch(`/admin/affiliates/${editGains.id}/gains`, {
        gains_totaux: editGains.gains_totaux,
        solde_disponible: editGains.solde_disponible
      });
      toast.success('Gains mis à jour', { className: 'toast-luxury' });
      setEditGains(null);
      loadAffiliates();
    } catch {}
  };

  if (!admin) return null;

  const tabs = [
    { id: 'dashboard', label: 'Vue d\'ensemble' },
    { id: 'affiliates', label: `Affiliés (${affiliates.length})` },
    { id: 'sales', label: `Ventes (${sales.length})` },
  ];

  return (
    <div className="min-h-screen hero-bg">
      {/* NAV ADMIN */}
      <nav className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5"
        style={{ background: 'rgba(10,10,10,0.97)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <span className="font-serif text-lg tracking-widest text-gold">RIDIX ÉLIXIR</span>
          <span className="text-xs text-white/20 tracking-widest">/ ADMIN</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/30 text-sm hidden md:block">⬡ {admin.username}</span>
          <button onClick={() => { logout(); navigate('/'); }}
            className="text-white/30 hover:text-white/60 text-xs tracking-widest uppercase transition-colors">
            Déconnexion
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* TABS */}
        <div className="flex gap-1 mb-8 p-1 rounded-lg w-fit"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-5 py-2 rounded text-xs tracking-widest uppercase transition-all ${
                tab === t.id ? 'btn-gold' : 'text-white/30 hover:text-white/50'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* DASHBOARD TAB */}
        {tab === 'dashboard' && (
          <div className="animate-fade-in space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Total Affiliés', value: stats.total_affiliates || 0, icon: '◈' },
                { label: 'Total Ventes', value: stats.total_sales || 0, icon: '◉' },
                { label: 'En Attente', value: stats.pending_sales || 0, icon: '◎' },
                { label: 'Commissions Payées', value: `${Number(stats.total_commissions_paid || 0).toLocaleString()} FCFA`, icon: '✦', highlight: true },
                { label: 'Commissions Dues', value: `${Number(stats.total_commissions_pending || 0).toLocaleString()} FCFA`, icon: '✧' },
              ].map((s, i) => (
                <div key={i} className={`stat-card rounded-xl p-5 ${s.highlight ? 'border border-yellow-500/40' : ''}`}>
                  <div className="flex justify-between mb-2">
                    <span className="text-white/30 text-xs tracking-widest uppercase">{s.label}</span>
                    <span className="text-lg opacity-30">{s.icon}</span>
                  </div>
                  <p className={`font-serif text-xl ${s.highlight ? 'text-gold' : 'text-white'}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Quick actions */}
            <div className="card-luxury rounded-xl p-6">
              <h3 className="font-serif text-lg text-white mb-4">Actions rapides</h3>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => { setTab('sales'); setShowSaleForm(true); }}
                  className="btn-gold px-5 py-2 rounded text-sm">+ Nouvelle vente</button>
                <button onClick={() => setTab('affiliates')}
                  className="px-5 py-2 rounded text-sm border border-white/10 text-white/50 hover:border-yellow-500/30 hover:text-white/70 transition-all">
                  Voir les affiliés
                </button>
                <button onClick={() => { setTab('sales'); setSaleFilter('en_attente'); }}
                  className="px-5 py-2 rounded text-sm border border-yellow-500/20 text-yellow-500/60 hover:bg-yellow-500/10 transition-all">
                  Ventes en attente ({stats.pending_sales || 0})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AFFILIATES TAB */}
        {tab === 'affiliates' && (
          <div className="animate-fade-in space-y-4">
            {/* Search */}
            <div className="flex gap-3">
              <input value={search} onChange={e => setSearch(e.target.value)}
                className="input-luxury flex-1 rounded-lg px-4 py-3 text-sm"
                placeholder="Rechercher par nom, WhatsApp ou code..." />
              <button onClick={loadAffiliates}
                className="btn-gold px-5 py-2 rounded text-sm flex-shrink-0">
                Rechercher
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-12"><div className="loader-ring w-8 h-8"/></div>
            ) : (
              <div className="card-luxury rounded-xl overflow-auto">
                <table className="w-full table-luxury min-w-[700px]">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left">Affilié</th>
                      <th className="px-4 py-3 text-left">Code</th>
                      <th className="px-4 py-3 text-right">Ventes</th>
                      <th className="px-4 py-3 text-right">Solde</th>
                      <th className="px-4 py-3 text-center">Statut</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {affiliates.map(aff => (
                      <tr key={aff.id} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3">
                          <p className="text-white/70 text-sm">{aff.prenom} {aff.nom}</p>
                          <p className="text-white/30 text-xs">{aff.whatsapp}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-gold/70">{aff.code_affilie}</td>
                        <td className="px-4 py-3 text-right text-sm text-white/50">{aff.total_ventes}</td>
                        <td className="px-4 py-3 text-right text-sm text-green-400/70">
                          {Number(aff.solde_disponible).toLocaleString()} F
                        </td>
                        <td className="px-4 py-3 text-center"><StatusBadge statut={aff.statut}/></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setEditGains({ ...aff })}
                              className="px-2 py-1 rounded text-xs border border-yellow-500/20 text-yellow-500/50 hover:bg-yellow-500/10 transition-all">
                              Éditer
                            </button>
                            <button
                              onClick={() => toggleAffiliateStatus(aff)}
                              className={`px-2 py-1 rounded text-xs border transition-all ${
                                aff.statut === 'actif'
                                  ? 'border-red-500/20 text-red-500/50 hover:bg-red-500/10'
                                  : 'border-green-500/20 text-green-500/50 hover:bg-green-500/10'
                              }`}>
                              {aff.statut === 'actif' ? 'Suspendre' : 'Activer'}
                            </button>
                            <button
                              onClick={() => deleteAffiliate(aff.id, `${aff.prenom} ${aff.nom}`)}
                              className="px-2 py-1 rounded text-xs border border-red-500/20 text-red-500/50 hover:bg-red-500/10 transition-all">
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {affiliates.length === 0 && (
                  <div className="text-center py-12 text-white/20">Aucun affilié trouvé</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SALES TAB */}
        {tab === 'sales' && (
          <div className="animate-fade-in space-y-4">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex gap-2">
                {['', 'en_attente', 'valide', 'refuse'].map(f => (
                  <button key={f} onClick={() => setSaleFilter(f)}
                    className={`px-4 py-2 rounded text-xs tracking-wider uppercase transition-all ${
                      saleFilter === f ? 'btn-gold' : 'border border-white/10 text-white/30 hover:border-yellow-500/30 hover:text-white/50'
                    }`}>
                    {f === '' ? 'Toutes' : f === 'en_attente' ? 'En attente' : f === 'valide' ? 'Validées' : 'Refusées'}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowSaleForm(!showSaleForm)}
                className="btn-gold px-5 py-2 rounded text-xs">
                {showSaleForm ? '✕ Fermer' : '+ Nouvelle Vente'}
              </button>
            </div>

            {/* Formulaire nouvelle vente */}
            {showSaleForm && (
              <div className="card-luxury rounded-xl p-6 animate-slide-up">
                <h3 className="font-serif text-lg text-white mb-4">Enregistrer une Vente</h3>
                <form onSubmit={submitNewSale} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Nom Client</label>
                    <input value={newSale.nom_client} onChange={e => setNewSale(p => ({...p, nom_client: e.target.value}))}
                      required className="input-luxury w-full rounded-lg px-4 py-3 text-sm" placeholder="Nom complet" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Produit</label>
                    <input value={newSale.produit} onChange={e => setNewSale(p => ({...p, produit: e.target.value}))}
                      required className="input-luxury w-full rounded-lg px-4 py-3 text-sm" placeholder="Nom du parfum" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Montant (FCFA)</label>
                    <input type="number" value={newSale.montant} onChange={e => setNewSale(p => ({...p, montant: e.target.value}))}
                      required className="input-luxury w-full rounded-lg px-4 py-3 text-sm" placeholder="15000" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Code Affilié</label>
                    <input value={newSale.code_affilie} onChange={e => setNewSale(p => ({...p, code_affilie: e.target.value}))}
                      required className="input-luxury w-full rounded-lg px-4 py-3 text-sm" placeholder="RIDIX4721" />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" className="btn-gold px-8 py-3 rounded text-sm">
                      Enregistrer la vente
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="card-luxury rounded-xl overflow-auto">
              <table className="w-full table-luxury min-w-[700px]">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left">Client</th>
                    <th className="px-4 py-3 text-left">Produit</th>
                    <th className="px-4 py-3 text-left">Code</th>
                    <th className="px-4 py-3 text-right">Montant</th>
                    <th className="px-4 py-3 text-center">Statut</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map(sale => (
                    <tr key={sale.id} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 text-sm text-white/70">{sale.nom_client}</td>
                      <td className="px-4 py-3 text-sm text-white/50">{sale.produit}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gold/70">{sale.code_affilie}</td>
                      <td className="px-4 py-3 text-right text-sm text-white/60">
                        {Number(sale.montant).toLocaleString()} F
                      </td>
                      <td className="px-4 py-3 text-center"><StatusBadge statut={sale.statut}/></td>
                      <td className="px-4 py-3">
                        {sale.statut === 'en_attente' ? (
                          <div className="flex gap-2 justify-center">
                            <button onClick={() => updateSaleStatus(sale.id, 'valide')}
                              className="px-2 py-1 rounded text-xs bg-green-900/30 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-all">
                              ✓ Valider
                            </button>
                            <button onClick={() => updateSaleStatus(sale.id, 'refuse')}
                              className="px-2 py-1 rounded text-xs bg-red-900/30 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all">
                              ✕ Refuser
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => updateSaleStatus(sale.id, 'en_attente')}
                            className="px-2 py-1 rounded text-xs border border-white/10 text-white/30 hover:border-yellow-500/20 hover:text-white/50 transition-all mx-auto block">
                            Réinitialiser
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sales.length === 0 && (
                <div className="text-center py-12 text-white/20">Aucune vente trouvée</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL EDIT GAINS */}
      {editGains && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)' }}>
          <div className="card-luxury rounded-2xl p-8 max-w-md w-full animate-slide-up">
            <h3 className="font-serif text-xl text-white mb-1">Modifier les gains</h3>
            <p className="text-white/30 text-sm mb-6">{editGains.prenom} {editGains.nom} · {editGains.code_affilie}</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Gains Totaux (FCFA)</label>
                <input type="number" value={editGains.gains_totaux}
                  onChange={e => setEditGains(p => ({...p, gains_totaux: e.target.value}))}
                  className="input-luxury w-full rounded-lg px-4 py-3" />
              </div>
              <div>
                <label className="block text-xs text-white/30 tracking-widest uppercase mb-2">Solde Disponible (FCFA)</label>
                <input type="number" value={editGains.solde_disponible}
                  onChange={e => setEditGains(p => ({...p, solde_disponible: e.target.value}))}
                  className="input-luxury w-full rounded-lg px-4 py-3" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveGains} className="btn-gold flex-1 py-3 rounded text-sm">Sauvegarder</button>
                <button onClick={() => setEditGains(null)}
                  className="flex-1 py-3 rounded text-sm border border-white/10 text-white/40 hover:border-yellow-500/20 transition-all">
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
