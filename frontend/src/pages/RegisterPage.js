import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showCode, setShowCode] = useState(null);
  const [form, setForm] = useState({
    nom: '', prenom: '', whatsapp: '',
    methode_paiement: 'Amanata',
    numero_paiement: '', password: '', confirmPassword: ''
  });

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Les mots de passe ne correspondent pas', { className: 'toast-luxury' });
    }
    if (form.password.length < 6) {
      return toast.error('Mot de passe trop court (min. 6 caractères)', { className: 'toast-luxury' });
    }

    setLoading(true);
    try {
      const data = await register({
        nom: form.nom, prenom: form.prenom,
        whatsapp: form.whatsapp,
        methode_paiement: form.methode_paiement,
        numero_paiement: form.numero_paiement,
        password: form.password
      });
      setShowCode(data.user.code_affilie);
      toast.success('Bienvenue chez Ridix Élixir !', { className: 'toast-luxury' });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Erreur lors de l\'inscription';
      const errors = err?.response?.data?.errors;
      if (errors?.length) errors.forEach(e => toast.error(e.msg, { className: 'toast-luxury' }));
      else toast.error(msg, { className: 'toast-luxury' });
    } finally {
      setLoading(false);
    }
  };

  if (showCode) {
    return (
      <div className="min-h-screen hero-bg flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center animate-slide-up">
          <div className="card-luxury rounded-2xl p-10">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)' }}>
              <span className="text-2xl">✓</span>
            </div>
            <h2 className="font-serif text-2xl text-white mb-2">Inscription réussie !</h2>
            <p className="text-white/40 text-sm mb-8">Votre code affilié unique est</p>
            <div className="code-badge rounded-xl px-8 py-4 mb-6">
              <p className="text-2xl text-gold font-mono tracking-widest">{showCode}</p>
            </div>
            <p className="text-xs text-white/30 mb-8 leading-relaxed">
              Conservez ce code précieusement. Il vous sera crédité 500 FCFA à chaque vente réalisée avec ce code.
            </p>
            <button
              onClick={() => { navigator.clipboard?.writeText(showCode); toast.success('Code copié !'); }}
              className="btn-gold px-6 py-3 rounded text-sm mb-4 w-full">
              Copier le code
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full px-6 py-3 rounded text-sm border border-white/10 text-white/50 hover:border-yellow-500/30 hover:text-white transition-all">
              Accéder à mon tableau de bord →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full animate-slide-up">
        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" className="inline-block">
            <p className="font-serif text-3xl tracking-widest text-gold">RIDIX ÉLIXIR</p>
          </Link>
          <div className="gold-divider max-w-xs mx-auto mt-4"/>
          <h1 className="font-serif text-2xl font-light text-white mt-4">Inscription Affilié</h1>
          <p className="text-white/30 text-sm mt-2 tracking-wide">Rejoignez le programme et commencez à gagner</p>
        </div>

        <div className="card-luxury rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nom / Prénom */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Nom</label>
                <input name="nom" value={form.nom} onChange={handleChange} required
                  className="input-luxury w-full rounded-lg px-4 py-3"
                  placeholder="Diallo" />
              </div>
              <div>
                <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Prénom</label>
                <input name="prenom" value={form.prenom} onChange={handleChange} required
                  className="input-luxury w-full rounded-lg px-4 py-3"
                  placeholder="Moussa" />
              </div>
            </div>

            {/* WhatsApp */}
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Numéro WhatsApp</label>
              <input name="whatsapp" value={form.whatsapp} onChange={handleChange} required
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="+227 90 00 00 00" />
            </div>

            {/* Méthode paiement */}
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Méthode de Paiement</label>
              <div className="grid grid-cols-2 gap-3">
                {['Amanata', 'MyNita'].map(method => (
                  <button key={method} type="button"
                    onClick={() => setForm(prev => ({ ...prev, methode_paiement: method }))}
                    className={`py-3 rounded-lg text-sm tracking-wider transition-all ${
                      form.methode_paiement === method
                        ? 'btn-gold'
                        : 'border border-white/10 text-white/40 hover:border-yellow-500/30 hover:text-white/60'
                    }`}>
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Numéro compte */}
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">
                Numéro {form.methode_paiement}
              </label>
              <input name="numero_paiement" value={form.numero_paiement} onChange={handleChange} required
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="Votre numéro de compte" />
            </div>

            {/* Mot de passe */}
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Mot de Passe</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} required
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="Minimum 6 caractères" />
            </div>

            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Confirmer le Mot de Passe</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="Répétez le mot de passe" />
            </div>

            <button type="submit" disabled={loading}
              className="btn-gold w-full py-4 rounded-lg mt-2 flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? (
                <><div className="loader-ring w-4 h-4"/>Création du compte...</>
              ) : (
                '✦ Créer mon compte affilié'
              )}
            </button>
          </form>

          <div className="gold-divider mt-6"/>
          <p className="text-center text-sm text-white/30">
            Déjà inscrit ?{' '}
            <Link to="/login" className="text-gold hover:underline transition-all">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
