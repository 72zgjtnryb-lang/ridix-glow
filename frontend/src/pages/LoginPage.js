import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ whatsapp: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.whatsapp, form.password);
      toast.success('Connexion réussie !', { className: 'toast-luxury' });
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Identifiants incorrects', { className: 'toast-luxury' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center px-6">
      <div className="max-w-md w-full animate-slide-up">
        <div className="text-center mb-10">
          <Link to="/">
            <p className="font-serif text-3xl tracking-widest text-gold">RIDIX ÉLIXIR</p>
          </Link>
          <div className="gold-divider max-w-xs mx-auto mt-4"/>
          <h1 className="font-serif text-2xl font-light text-white mt-4">Espace Affilié</h1>
          <p className="text-white/30 text-sm mt-2">Connectez-vous pour accéder à votre tableau de bord</p>
        </div>

        <div className="card-luxury rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Numéro WhatsApp</label>
              <input
                type="text" required value={form.whatsapp}
                onChange={e => setForm(p => ({ ...p, whatsapp: e.target.value }))}
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="+227 90 00 00 00" />
            </div>
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Mot de Passe</label>
              <input
                type="password" required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="btn-gold w-full py-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <><div className="loader-ring w-4 h-4"/>Connexion...</> : '✦ Se Connecter'}
            </button>
          </form>

          <div className="gold-divider mt-6"/>
          <p className="text-center text-sm text-white/30">
            Pas encore affilié ?{' '}
            <Link to="/register" className="text-gold hover:underline">Inscription gratuite</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
