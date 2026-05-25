import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ username: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminLogin(form.username, form.password);
      toast.success('Accès admin autorisé', { className: 'toast-luxury' });
      navigate('/admin');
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
          <h1 className="font-serif text-2xl font-light text-white mt-4">Administration</h1>
          <p className="text-white/20 text-xs mt-2 tracking-widest uppercase">Accès restreint</p>
        </div>

        <div className="card-luxury rounded-2xl p-8">
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.2)' }}>
              <span className="text-gold">⬡</span>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Identifiant</label>
              <input type="text" required value={form.username}
                onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="admin" />
            </div>
            <div>
              <label className="block text-xs text-white/40 tracking-widest uppercase mb-2">Mot de Passe</label>
              <input type="password" required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="input-luxury w-full rounded-lg px-4 py-3"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="btn-gold w-full py-4 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <><div className="loader-ring w-4 h-4"/>Vérification...</> : '⬡ Accéder au panel'}
            </button>
          </form>
        </div>
        <p className="text-center mt-6">
          <Link to="/" className="text-white/20 hover:text-white/40 text-xs transition-colors">← Retour au site</Link>
        </p>
      </div>
    </div>
  );
}
