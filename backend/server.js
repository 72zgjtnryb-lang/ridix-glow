require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const db = require("./config/database");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 5000;

// ============ MIDDLEWARES ============

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Configurer trust proxy
app.set("trust proxy", 1);

// Rate limiting global (SAUF authentification)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress;
  },
  message: {
    success: false,
    message: "Trop de requêtes, réessayez dans 15 minutes",
  },
  skip: (req) => {
    // ⏭️ PAS de limite pour auth et admin
    return (
      req.path.startsWith("/api/auth") || req.path.startsWith("/api/admin")
    );
  },
});

app.use("/api/", limiter);

// ============ ROUTES ============

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// Route de santé
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Ridix Élixir API opérationnelle 🌿",
    version: "1.0.0",
  });
});

// Redirection liens affiliés
app.get("/ref/:code", async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, nom, prenom FROM users WHERE code_affilie = ?",
      [req.params.code],
    );
    if (users.length === 0) {
      return res.redirect(process.env.FRONTEND_URL || "http://localhost:3000");
    }
    res.redirect(
      `${process.env.FRONTEND_URL || "http://localhost:3000"}?ref=${req.params.code}`,
    );
  } catch (err) {
    res.redirect(process.env.FRONTEND_URL || "http://localhost:3000");
  }
});

// 🌿 Redirection WhatsApp avec message prérempli
app.get("/wa/:code", async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT nom, prenom FROM users WHERE code_affilie = ?",
      [req.params.code],
    );

    if (users.length === 0) {
      return res.redirect(`https://wa.me/22776269449`);
    }

    const affilieName = `${users[0].prenom} ${users[0].nom}`;
    const affiliateCode = req.params.code;

    // Message prérempli avec le code d'affiliation
    const prefilledMessage = `Vouvenez de la part de *${affiliateCode}* (recommandé par ${affilieName}).\n\nVous pouvez indiquer le parfum que vous souhaitez.\n\nVotre commande sera parfaitement livrée et le paiement se fera à la livraison.\n\n🌿 *Ridix Élixir - Parfums de Luxe*`;

    const encodedMessage = encodeURIComponent(prefilledMessage);
    const whatsappUrl = `https://wa.me/22776269449?text=${encodedMessage}`;

    res.redirect(whatsappUrl);
  } catch (err) {
    res.redirect(`https://wa.me/22776269449`);
  }
});

// 404
app.use("*", (req, res) => {
  res.status(404).json({ success: false, message: "Route non trouvée" });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error("Erreur non gérée:", err);
  res
    .status(500)
    .json({ success: false, message: "Erreur interne du serveur" });
});

// ============ INITIALISATION ============

async function initAdmin() {
  try {
    const [admins] = await db.query("SELECT id FROM admins LIMIT 1");
    if (admins.length > 0) {
      const [[admin]] = await db.query(
        "SELECT password_hash FROM admins LIMIT 1",
      );
      if (admin.password_hash.includes("placeholder")) {
        const hash = await bcrypt.hash(
          process.env.ADMIN_PASSWORD || "Admin@Ridix2024",
          12,
        );
        await db.query("UPDATE admins SET password_hash = ? WHERE id = 1", [
          hash,
        ]);
        console.log("✅ Mot de passe admin initialisé");
      }
    }
  } catch (err) {
    console.log(
      "ℹ️  Table admins non trouvée - exécutez le schéma SQL d'abord",
    );
  }
}

app.listen(PORT, async () => {
  console.log(`\n🌿 ================================`);
  console.log(`   RIDIX ÉLIXIR API - Port ${PORT}`);
  console.log(`🌿 ================================`);
  console.log(`✅ Serveur démarré: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health\n`);
  await initAdmin();
});

module.exports = app;
