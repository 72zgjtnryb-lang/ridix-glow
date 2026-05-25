// Frontend - Page de redirection vers WhatsApp pour les affiliés
import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function AffiliateRedirect() {
  const { code } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!code) {
      navigate("/");
      return;
    }

    // Message WhatsApp personnalisé avec le code d'affiliation
    const message = `Je viens de la part de ${code}.
Vous pouvez indiquer le parfum que vous souhaitez.
Votre commande sera parfaitement livrée et le paiement se fera à la livraison.`;

    // Encodage du message pour l'URL
    const encodedMessage = encodeURIComponent(message);

    // Redirection vers WhatsApp avec le message pré-rempli
    // Numéro: +227 76269449
    const whatsappUrl = `https://wa.me/22776269449?text=${encodedMessage}`;

    // Rediriger vers WhatsApp
    setTimeout(() => {
      window.location.href = whatsappUrl;
    }, 500);
  }, [code, navigate]);

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center px-6">
      <div className="text-center">
        <div className="mb-8">
          <p className="font-serif text-4xl tracking-widest text-gold mb-2">
            ✦ RIDIX ÉLIXIR ✦
          </p>
          <div className="h-1 w-24 bg-gradient-to-r from-gold to-transparent mx-auto" />
        </div>

        <div className="card-luxury rounded-2xl p-8 max-w-md">
          <div className="mb-6">
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center"
              style={{
                background: "rgba(212,175,55,0.1)",
                border: "2px solid rgba(212,175,55,0.3)",
              }}
            >
              <span className="text-3xl">💬</span>
            </div>
          </div>

          <h1 className="font-serif text-2xl text-white mb-2">
            Redirection WhatsApp
          </h1>
          <p className="text-white/60 mb-4">
            Connectez-vous avec nous pour passer votre commande...
          </p>

          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gold animate-pulse" />
            <p className="text-white/40 text-sm">Redirection en cours...</p>
          </div>
        </div>

        <p className="text-white/20 text-xs mt-8">
          Code affilié: <span className="text-gold font-mono">{code}</span>
        </p>
      </div>
    </div>
  );
}
