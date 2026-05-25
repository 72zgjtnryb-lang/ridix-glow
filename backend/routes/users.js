const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const db = require('../config/database');

// GET /api/users/me - Profil de l'affilié connecté
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, nom, prenom, whatsapp, methode_paiement, numero_paiement, code_affilie, lien_affilie, total_ventes, gains_totaux, solde_disponible, statut, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    res.json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Erreur profil:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/users/sales - Ventes de l'affilié
router.get('/sales', authMiddleware, async (req, res) => {
  try {
    const [user] = await db.query('SELECT code_affilie FROM users WHERE id = ?', [req.user.id]);
    if (user.length === 0) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });

    const [sales] = await db.query(
      'SELECT * FROM sales WHERE code_affilie = ? ORDER BY created_at DESC',
      [user[0].code_affilie]
    );

    res.json({ success: true, sales });
  } catch (error) {
    console.error('Erreur ventes:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/users/commissions - Commissions de l'affilié
router.get('/commissions', authMiddleware, async (req, res) => {
  try {
    const [commissions] = await db.query(
      `SELECT c.*, s.nom_client, s.produit, s.montant as montant_vente
       FROM commissions c
       JOIN sales s ON c.sale_id = s.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, commissions });
  } catch (error) {
    console.error('Erreur commissions:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/users/stats - Statistiques résumées
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [user] = await db.query(
      'SELECT total_ventes, gains_totaux, solde_disponible FROM users WHERE id = ?',
      [req.user.id]
    );

    const [user2] = await db.query('SELECT code_affilie FROM users WHERE id = ?', [req.user.id]);
    const code = user2[0]?.code_affilie;

    const [salesByStatus] = await db.query(
      `SELECT statut, COUNT(*) as count FROM sales WHERE code_affilie = ? GROUP BY statut`,
      [code]
    );

    res.json({
      success: true,
      stats: {
        ...user[0],
        sales_by_status: salesByStatus
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
