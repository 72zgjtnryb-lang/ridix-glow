const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const db = require("../config/database");

// Génération du code affilié unique stylé basé sur le nom
function generateAffiliateCodeFromName(nom, prenom) {
  // Format: RIDIX-NOMPRENOM-001
  const nomNet = nom.replace(/\s+/g, "").substring(0, 6).toUpperCase();
  const prenomNet = prenom.replace(/\s+/g, "").substring(0, 4).toUpperCase();
  const codeBase = `RIDIX-${nomNet}${prenomNet}`;
  return codeBase;
}

async function getUniqueCode(db, nom, prenom) {
  let code;
  let exists = true;
  let counter = 0;
  const codeBase = generateAffiliateCodeFromName(nom, prenom);

  while (exists && counter < 1000) {
    const suffix = String(counter + 1).padStart(3, "0");
    code = `${codeBase}-${suffix}`;
    const [rows] = await db.query(
      "SELECT id FROM users WHERE code_affilie = ?",
      [code],
    );
    exists = rows.length > 0;
    counter++;
  }
  return code;
}

// POST /api/auth/register
router.post(
  "/register",
  [
    body("nom").trim().notEmpty().withMessage("Le nom est requis"),
    body("prenom").trim().notEmpty().withMessage("Le prénom est requis"),
    body("whatsapp")
      .trim()
      .notEmpty()
      .withMessage("Le numéro WhatsApp est requis")
      .matches(/^[0-9+\s-]{8,20}$/)
      .withMessage("Numéro WhatsApp invalide"),
    body("methode_paiement")
      .isIn(["Amanata", "MyNita"])
      .withMessage("Méthode de paiement invalide"),
    body("numero_paiement")
      .trim()
      .notEmpty()
      .withMessage("Le numéro de compte est requis"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Le mot de passe doit faire au moins 6 caractères"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      nom,
      prenom,
      whatsapp,
      methode_paiement,
      numero_paiement,
      password,
    } = req.body;

    try {
      // Vérifier doublon WhatsApp
      const [existing] = await db.query(
        "SELECT id FROM users WHERE whatsapp = ?",
        [whatsapp],
      );
      if (existing.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Ce numéro WhatsApp est déjà enregistré",
        });
      }

      // Hash du mot de passe
      const password_hash = await bcrypt.hash(password, 12);

      // Générer code affilié unique basé sur le nom
      const code_affilie = await getUniqueCode(db, nom, prenom);
      const lien_affilie = `${process.env.SITE_URL || "https://ridixelixir.com"}/ref/${code_affilie}`;

      // Insérer l'utilisateur
      const [result] = await db.query(
        `INSERT INTO users (nom, prenom, whatsapp, methode_paiement, numero_paiement, password_hash, code_affilie, lien_affilie)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nom,
          prenom,
          whatsapp,
          methode_paiement,
          numero_paiement,
          password_hash,
          code_affilie,
          lien_affilie,
        ],
      );

      // Générer JWT
      const token = jwt.sign(
        { id: result.insertId, whatsapp, role: "user" },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
      );

      res.status(201).json({
        success: true,
        message: "Inscription réussie ! Bienvenue chez Ridix Élixir",
        token,
        user: {
          id: result.insertId,
          nom,
          prenom,
          whatsapp,
          code_affilie,
          lien_affilie,
          methode_paiement,
        },
      });
    } catch (error) {
      console.error("Erreur inscription:", error);
      res.status(500).json({
        success: false,
        message: "Erreur serveur, veuillez réessayer",
      });
    }
  },
);

// POST /api/auth/login
router.post(
  "/login",
  [
    body("whatsapp")
      .trim()
      .notEmpty()
      .withMessage("Le numéro WhatsApp est requis"),
    body("password").notEmpty().withMessage("Le mot de passe est requis"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { whatsapp, password } = req.body;

    try {
      const [users] = await db.query("SELECT * FROM users WHERE whatsapp = ?", [
        whatsapp,
      ]);
      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Numéro WhatsApp ou mot de passe incorrect",
        });
      }

      const user = users[0];

      if (user.statut === "suspendu") {
        return res.status(403).json({
          success: false,
          message: "Votre compte est suspendu. Contactez l'administration.",
        });
      }

      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        return res.status(401).json({
          success: false,
          message: "Numéro WhatsApp ou mot de passe incorrect",
        });
      }

      const token = jwt.sign(
        { id: user.id, whatsapp: user.whatsapp, role: "user" },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
      );

      res.json({
        success: true,
        message: "Connexion réussie",
        token,
        user: {
          id: user.id,
          nom: user.nom,
          prenom: user.prenom,
          whatsapp: user.whatsapp,
          code_affilie: user.code_affilie,
          lien_affilie: user.lien_affilie,
          methode_paiement: user.methode_paiement,
          total_ventes: user.total_ventes,
          gains_totaux: user.gains_totaux,
          solde_disponible: user.solde_disponible,
        },
      });
    } catch (error) {
      console.error("Erreur connexion:", error);
      res.status(500).json({ success: false, message: "Erreur serveur" });
    }
  },
);

// POST /api/auth/admin/login
router.post(
  "/admin/login",
  [
    body("username").trim().notEmpty().withMessage("Nom d'utilisateur requis"),
    body("password").notEmpty().withMessage("Mot de passe requis"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { username, password } = req.body;

    try {
      const [admins] = await db.query(
        "SELECT * FROM admins WHERE username = ? OR email = ?",
        [username, username],
      );
      if (admins.length === 0) {
        return res
          .status(401)
          .json({ success: false, message: "Identifiants incorrects" });
      }

      const admin = admins[0];
      const isValid = await bcrypt.compare(password, admin.password_hash);
      if (!isValid) {
        return res
          .status(401)
          .json({ success: false, message: "Identifiants incorrects" });
      }

      const token = jwt.sign(
        { id: admin.id, username: admin.username, role: admin.role },
        process.env.JWT_SECRET,
        { expiresIn: "24h" },
      );

      res.json({
        success: true,
        message: "Connexion admin réussie",
        token,
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error("Erreur login admin:", error);
      res.status(500).json({ success: false, message: "Erreur serveur" });
    }
  },
);

module.exports = router;
