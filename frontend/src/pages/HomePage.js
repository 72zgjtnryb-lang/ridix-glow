import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '◈', title: 'Inscription Gratuite', desc: 'Rejoignez le programme sans frais. Votre code affilié est généré instantanément.' },
  { icon: '◉', title: 'Via WhatsApp', desc: 'Partagez votre lien depuis WhatsApp. Simplicité absolue, résultats garantis.' },
  { icon: '◎', title: 'Paiement Sécurisé', desc: 'Vos gains via Amanata ou MyNita. Transactions protégées et transparentes.' },
  { icon: '◈', title: 'Revenus Illimités', desc: 'Chaque vente = 500 FCFA. Sans plafond, sans limite de temps.' },
];

export default function HomePage() {
  const { user } = useAuth();
  const heroRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const handleMouse = (e) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = (e.clientX - left) / width;
      const y = (e.clientY - top) / height;
      el.style.setProperty('--mouse-x', x);
      el.style.setProperty('--mouse-y', y);
    };
    el.addEventListener('mousemove', handleMouse);
    return () => el.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="min-h-screen hero-bg">

      {/* NAV */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between"
        style={{ background: 'linear-gradient(to bottom, rgba(10,10,10,0.95), transparent)', backdropFilter: 'blur(20px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border border-yellow-500/40 flex items-center justify-center text-xs"
            style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(212,175,55,0.05))' }}>
            ✦
          </div>
          <span className="font-serif text-xl tracking-widest text-gold">RIDIX ÉLIXIR</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link to="/dashboard"
              className="btn-gold px-6 py-2 rounded text-sm font-semibold">
              Mon Tableau de Bord
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-white/60 hover:text-white text-sm tracking-wider transition-colors">
                Connexion
              </Link>
              <Link to="/register"
                className="btn-gold px-6 py-2 rounded text-sm">
                Devenir Affilié
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        {/* Orbs décoratifs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5 animate-float"
            style={{ background: 'radial-gradient(circle, #D4AF37, transparent)', filter: 'blur(40px)' }}/>
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-5 animate-float"
            style={{ background: 'radial-gradient(circle, #D4AF37, transparent)', filter: 'blur(50px)', animationDelay: '3s' }}/>
          {/* Particules */}
          {[...Array(12)].map((_, i) => (
            <div key={i} className="absolute w-1 h-1 rounded-full opacity-20 animate-float"
              style={{
                background: '#D4AF37',
                left: `${10 + i * 8}%`,
                top: `${20 + (i % 5) * 15}%`,
                animationDelay: `${i * 0.5}s`,
                animationDuration: `${5 + i % 4}s`
              }}/>
          ))}
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Ornement */}
          <div className="flex items-center justify-center gap-4 mb-8 animate-fade-in">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-yellow-500/50"/>
            <span className="text-yellow-500/60 text-xs tracking-[0.4em] uppercase">Programme Affilié</span>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-yellow-500/50"/>
          </div>

          {/* Logo */}
          <div className="mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h1 className="font-serif text-6xl md:text-8xl font-light tracking-widest"
              style={{ letterSpacing: '0.2em' }}>
              <span className="text-gold">RIDIX</span>
            </h1>
            <p className="font-serif text-xl md:text-2xl tracking-[0.5em] text-white/40 mt-1">É L I X I R</p>
          </div>

          <div className="gold-divider max-w-xs mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}/>

          {/* Headline */}
          <div className="mt-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <h2 className="font-serif text-3xl md:text-5xl font-light leading-tight text-white">
              Devenez Affilié{' '}
              <span className="italic text-gold">Ridix Élixir</span>
            </h2>
            <p className="mt-4 text-2xl md:text-3xl font-serif text-white/70">
              et gagnez{' '}
              <span className="text-gold font-semibold">500 FCFA</span>
              {' '}par vente
            </p>
          </div>

          {/* Sous-titre */}
          <p className="mt-6 text-lg text-white/40 max-w-xl mx-auto font-light tracking-wide animate-fade-in"
            style={{ animationDelay: '0.4s' }}>
            Rejoignez notre réseau d'ambassadeurs et transformez votre influence en revenus réels. 
            Inscription gratuite, paiement garanti.
          </p>

          {/* CTA */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up"
            style={{ animationDelay: '0.5s' }}>
            <Link to="/register"
              className="btn-gold px-10 py-4 rounded text-base inline-block animate-pulse-gold">
              ✦ Commencer Maintenant
            </Link>
            <Link to="/login"
              className="px-10 py-4 rounded text-base border border-white/10 text-white/50 hover:border-yellow-500/30 hover:text-white/80 transition-all tracking-wider uppercase text-sm">
              Déjà affilié ?
            </Link>
          </div>

          {/* Stats rapides */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-md mx-auto animate-fade-in" style={{ animationDelay: '0.6s' }}>
            {[
              { value: '500', unit: 'FCFA', label: 'Par vente' },
              { value: '∞', unit: '', label: 'Sans limite' },
              { value: '24h', unit: '', label: 'Inscription' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <p className="font-serif text-2xl text-gold">{s.value}<span className="text-sm ml-1 text-white/40">{s.unit}</span></p>
                <p className="text-xs text-white/30 tracking-widest mt-1 uppercase">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-px h-12 bg-gradient-to-b from-yellow-500/40 to-transparent mx-auto"/>
        </div>
      </section>

      {/* AVANTAGES */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] text-yellow-500/60 uppercase mb-4">Pourquoi nous rejoindre</p>
            <h2 className="font-serif text-4xl font-light text-white">
              Les avantages <span className="italic text-gold">exclusifs</span>
            </h2>
            <div className="gold-divider max-w-xs mx-auto mt-6"/>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card-luxury rounded-xl p-6 transition-all duration-500 group cursor-default"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-2xl mb-4 text-yellow-500/60 group-hover:text-yellow-400 transition-colors">{f.icon}</div>
                <h3 className="font-serif text-lg font-medium text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 opacity-30"
          style={{ background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.04) 0%, transparent 70%)' }}/>
        <div className="max-w-3xl mx-auto relative">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.4em] text-yellow-500/60 uppercase mb-4">Processus simple</p>
            <h2 className="font-serif text-4xl font-light text-white">
              Comment ça <span className="italic text-gold">fonctionne</span>
            </h2>
          </div>

          <div className="space-y-0">
            {[
              { num: '01', title: 'Inscription gratuite', desc: 'Remplissez le formulaire en 2 minutes. Votre code affilié unique est généré automatiquement.' },
              { num: '02', title: 'Partagez votre code', desc: 'Diffusez votre lien personnel via WhatsApp, réseaux sociaux ou tout autre canal.' },
              { num: '03', title: 'Vente confirmée', desc: 'Lorsqu\'un client achète avec votre code, la vente est enregistrée en temps réel.' },
              { num: '04', title: '500 FCFA crédités', desc: 'À chaque validation, 500 FCFA sont automatiquement ajoutés à votre solde.' },
            ].map((step, i) => (
              <div key={i} className="flex gap-6 relative py-6">
                {i < 3 && (
                  <div className="absolute left-6 top-16 bottom-0 w-px"
                    style={{ background: 'linear-gradient(to bottom, rgba(212,175,55,0.3), transparent)' }}/>
                )}
                <div className="flex-shrink-0 w-12 h-12 rounded-full border border-yellow-500/30 flex items-center justify-center z-10"
                  style={{ background: 'rgba(212,175,55,0.08)' }}>
                  <span className="font-mono text-xs text-yellow-500/70">{step.num}</span>
                </div>
                <div className="pt-2">
                  <h3 className="font-serif text-lg font-medium text-white mb-1">{step.title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="card-luxury rounded-2xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20"
              style={{ background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.15), transparent)' }}/>
            <div className="relative z-10">
              <p className="text-yellow-500/60 text-xs tracking-widest uppercase mb-4">Rejoignez-nous</p>
              <h2 className="font-serif text-3xl font-light text-white mb-2">
                Prêt à <span className="italic text-gold">commencer</span> ?
              </h2>
              <p className="text-white/40 mb-8 text-sm">Inscription gratuite · Code immédiat · Gains illimités</p>
              <Link to="/register"
                className="btn-gold px-12 py-4 rounded inline-block text-sm animate-pulse-gold">
                ✦ Créer mon compte affilié
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-serif text-sm tracking-widest text-gold">RIDIX ÉLIXIR</span>
          <p className="text-white/20 text-xs tracking-wider">© 2024 Ridix Élixir · Tous droits réservés</p>
          <Link to="/admin/login" className="text-white/20 hover:text-white/40 text-xs transition-colors">
            Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}
