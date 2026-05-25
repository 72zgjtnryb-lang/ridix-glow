import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, unit, icon, highlight }) => (
  <div className={`stat-card rounded-xl p-5 transition-all duration-300 hover:scale-[1.02] ${highlight ? 'border border-yellow-500/40' : ''}`}>
    <div className="flex items-start justify-between mb-3">
      <span className="text-white/30 text-xs tracking-widest uppercase">{label}</span>
      <span className="text-lg opacity-40">{icon}</span>
    </div>
    <p className="font-serif text-2xl font-light">
      <span className={highlight ? 'text-gold' : 'text-white'}>{value}</span>
      {unit && <span className="text-sm text-white/40 ml-1">{unit}</span>}
    </p>
  </div>
);

const StatusBadge = ({ statut }) => {
  const map = {
    en_attente: { cls: 'badge-pending', label: 'En attente', dot: '◎' },
    valide:     { cls: 'badge-valid',   label: 'Validé',     dot: '◉' },
    refuse:     { cls: 'badge-refused', label: 'Refusé',     dot: '◈' },
  };
  const s = map[statut] || map.en_attente;
  return (
    <span className={`${s.cls} px-3 py-1 rounded-full text-xs`}>{s.dot} {s.label}</span>
  );
};

export default function DashboardPage() {
  const { user, logout, refreshUser, darkMode, setDarkMode, API } = useAuth();
  const navigate = useNavigate();
  const [sales, setSales] = useState([]);
  const [loadingSales, setLoadingSales] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    refreshUser();
    fetchSales();
  }, []); // eslint-disable-line

  const fetchSales = async () => {
    try {
      const { data } = await API.get('/users/sales');
      setSales(data.sales || []);
    } catch {}
    finally { setLoadingSales(false); }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(user?.code_affilie || '');
    toast.success('Code copié dans le presse-papiers !', { className: 'toast-luxury' });
  };

  const shareWhatsApp = () => {
    const link = user?.lien_affilie || `https://ridixelixir.com/ref/${user?.code_affilie}`;
    const msg = `🌿 *Ridix Élixir* - Parfums de luxe\n\nUtilisez mon code *${user?.code_affilie}* pour votre commande !\n🔗 ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen hero-bg">
      {/* NAV */}
      <nav className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5"
        style={{ background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <Link to="/">
            <span className="font-serif text-lg tracking-widest text-gold">RIDIX ÉLIXIR</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setDarkMode(!darkMode)}
            className="text-white/30 hover:text-white/60 text-sm transition-colors" title="Thème">
            {darkMode ? '◑' : '◐'}
          </button>
          <span className="hidden md:block text-white/30 text-sm">
            {user.prenom} {user.nom}
          </span>
          <button onClick={handleLogout}
            className="text-white/30 hover:text-white/60 text-xs tracking-widest uppercase transition-colors">
            Déconnexion
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 animate-fade-in">
          <div>
            <p className="text-xs text-white/30 tracking-widest uppercase mb-1">Tableau de Bord</p>
            <h1 className="font-serif text-3xl font-light text-white">
              Bonjour, <span className="text-gold italic">{user.prenom}</span>
            </h1>
          </div>
          {/* Code affilié */}
          <div className="code-badge rounded-xl px-6 py-3 flex items-center gap-4">
            <div>
              <p className="text-xs text-white/30 tracking-widest uppercase mb-1">Code Affilié</p>
              <p className="font-mono text-xl text-gold tracking-widest">{user.code_affilie}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={copyCode}
                className="px-3 py-1 rounded text-xs border border-yellow-500/30 text-yellow-500/70 hover:bg-yellow-500/10 transition-all">
                Copier
              </button>
              <button onClick={shareWhatsApp}
                className="px-3 py-1 rounded text-xs bg-green-900/30 border border-green-500/30 text-green-400/70 hover:bg-green-500/10 transition-all">
                WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* COMMISSION BADGE */}
        <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-lg animate-fade-in"
          style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}>
          <span className="text-gold text-lg">✦</span>
          <p className="text-sm text-white/60">
            <span className="text-gold font-semibold">500 FCFA</span> gagnés par vente validée
          </p>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
          <StatCard label="Total Ventes" value={user.total_ventes} icon="◈" />
          <StatCard label="Gains Totaux" value={Number(user.gains_totaux || 0).toLocaleString()} unit="FCFA" icon="✦" highlight />
          <StatCard label="Solde Dispo" value={Number(user.solde_disponible || 0).toLocaleString()} unit="FCFA" icon="◉" highlight />
          <StatCard label="Méthode" value={user.methode_paiement} icon="◎" />
        </div>

        {/* LIEN AFFILIÉ */}
        <div className="card-luxury rounded-xl p-5 mb-8 animate-fade-in">
          <p className="text-xs text-white/30 tracking-widest uppercase mb-3">Votre Lien Affilié</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 text-sm text-white/50 bg-black/30 rounded px-3 py-2 font-mono truncate">
              {user.lien_affilie || `https://ridixelixir.com/ref/${user.code_affilie}`}
            </code>
            <button
              onClick={() => { navigator.clipboard?.writeText(user.lien_affilie); toast.success('Lien copié !'); }}
              className="px-4 py-2 text-xs btn-gold rounded flex-shrink-0">
              Copier
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-1 mb-6 p-1 rounded-lg w-fit"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {[
            { id: 'overview', label: 'Aperçu' },
            { id: 'sales', label: `Ventes (${sales.length})` },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded text-xs tracking-widest uppercase transition-all ${
                activeTab === tab.id ? 'btn-gold' : 'text-white/30 hover:text-white/50'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4 animate-fade-in">
            {/* Résumé */}
            <div className="card-luxury rounded-xl p-6">
              <h3 className="font-serif text-lg text-white mb-4">Résumé du compte</h3>
              <div className="space-y-3">
                {[
                  { label: 'Numéro WhatsApp', value: user.whatsapp },
                  { label: 'Méthode de paiement', value: user.methode_paiement },
                  { label: 'Numéro de compte', value: user.numero_paiement },
                  { label: 'Membre depuis', value: user.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR') : '—' },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-white/30 text-sm">{row.label}</span>
                    <span className="text-white/70 text-sm font-mono">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructions */}
            <div className="card-luxury rounded-xl p-6">
              <h3 className="font-serif text-lg text-white mb-4">Comment gagner plus ?</h3>
              <div className="space-y-3">
                {[
                  'Partagez votre code sur vos statuts WhatsApp',
                  'Envoyez votre lien dans les groupes WhatsApp',
                  'Recommandez Ridix Élixir à vos proches',
                  'Publiez sur vos réseaux sociaux',
                ].map((tip, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-gold text-xs mt-1">✦</span>
                    <p className="text-white/40 text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: SALES */}
        {activeTab === 'sales' && (
          <div className="animate-fade-in">
            {loadingSales ? (
              <div className="flex justify-center py-12">
                <div className="loader-ring w-8 h-8"/>
              </div>
            ) : sales.length === 0 ? (
              <div className="card-luxury rounded-xl p-12 text-center">
                <p className="text-4xl mb-4 opacity-20">◎</p>
                <p className="text-white/30 font-serif text-lg">Aucune vente pour l'instant</p>
                <p className="text-white/20 text-sm mt-2">Partagez votre code affilié pour commencer</p>
                <button onClick={shareWhatsApp}
                  className="mt-6 btn-gold px-8 py-3 rounded text-sm inline-block">
                  Partager sur WhatsApp
                </button>
              </div>
            ) : (
              <div className="card-luxury rounded-xl overflow-hidden">
                <table className="w-full table-luxury">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left">Client</th>
                      <th className="px-4 py-3 text-left hidden md:table-cell">Produit</th>
                      <th className="px-4 py-3 text-right hidden sm:table-cell">Montant</th>
                      <th className="px-4 py-3 text-center">Statut</th>
                      <th className="px-4 py-3 text-right hidden md:table-cell">Commission</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map(sale => (
                      <tr key={sale.id} className="border-t border-white/5 transition-colors">
                        <td className="px-4 py-3 text-sm text-white/70">{sale.nom_client}</td>
                        <td className="px-4 py-3 text-sm text-white/50 hidden md:table-cell">{sale.produit}</td>
                        <td className="px-4 py-3 text-sm text-right text-white/50 hidden sm:table-cell">
                          {Number(sale.montant).toLocaleString()} FCFA
                        </td>
                        <td className="px-4 py-3 text-center">
                          <StatusBadge statut={sale.statut} />
                        </td>
                        <td className="px-4 py-3 text-right text-sm hidden md:table-cell">
                          {sale.statut === 'valide' ? (
                            <span className="text-green-400">+500 FCFA</span>
                          ) : sale.statut === 'refuse' ? (
                            <span className="text-white/20">—</span>
                          ) : (
                            <span className="text-yellow-500/50">En attente</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
