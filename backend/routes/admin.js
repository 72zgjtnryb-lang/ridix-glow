const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../middleware/auth');
const db = require('../config/database');

// GET /api/admin/dashboard - Stats globales
router.get('/dashboard', adminMiddleware, async (req, res) => {
  try {
    const [[totalAffiliates]] = await db.query('SELECT COUNT(*) as count FROM users');
    const [[totalSales]] = await db.query('SELECT COUNT(*) as count FROM sales');
    const [[pendingSales]] = await db.query("SELECT COUNT(*) as count FROM sales WHERE statut = 'en_attente'");
    const [[totalCommissions]] = await db.query("SELECT COALESCE(SUM(montant), 0) as total FROM commissions WHERE statut = 'paye'");
    const [[pendingCommissions]] = await db.query("SELECT COALESCE(SUM(montant), 0) as total FROM commissions WHERE statut = 'en_attente'");

    res.json({
      success: true,
      stats: {
        total_affiliates: totalAffiliates.count,
        total_sales: totalSales.count,
        pending_sales: pendingSales.count,
        total_commissions_paid: totalCommissions.total,
        total_commissions_pending: pendingCommissions.total
      }
    });
  } catch (error) {
    console.error('Erreur dashboard admin:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/admin/affiliates - Liste tous les affiliés
router.get('/affiliates', adminMiddleware, async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, nom, prenom, whatsapp, methode_paiement, code_affilie, total_ventes, gains_totaux, solde_disponible, statut, created_at FROM users';
    let params = [];

    if (search) {
      query += ' WHERE nom LIKE ? OR prenom LIKE ? OR whatsapp LIKE ? OR code_affilie LIKE ?';
      const s = `%${search}%`;
      params = [s, s, s, s];
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [affiliates] = await db.query(query, params);

    const [[{ total }]] = await db.query(
      search
        ? 'SELECT COUNT(*) as total FROM users WHERE nom LIKE ? OR prenom LIKE ? OR whatsapp LIKE ? OR code_affilie LIKE ?'
        : 'SELECT COUNT(*) as total FROM users',
      search ? [`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`] : []
    );

    res.json({ success: true, affiliates, pagination: { total, page, limit, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Erreur liste affiliés:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/admin/affiliates/:id - Supprimer un affilié
router.delete('/affiliates/:id', adminMiddleware, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Affilié non trouvé' });
    }
    res.json({ success: true, message: 'Affilié supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PATCH /api/admin/affiliates/:id/status - Modifier statut affilié
router.patch('/affiliates/:id/status', adminMiddleware, async (req, res) => {
  const { statut } = req.body;
  if (!['actif', 'suspendu'].includes(statut)) {
    return res.status(400).json({ success: false, message: 'Statut invalide' });
  }
  try {
    await db.query('UPDATE users SET statut = ? WHERE id = ?', [statut, req.params.id]);
    res.json({ success: true, message: `Compte ${statut === 'actif' ? 'activé' : 'suspendu'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PATCH /api/admin/affiliates/:id/gains - Modifier les gains
router.patch('/affiliates/:id/gains', adminMiddleware, async (req, res) => {
  const { gains_totaux, solde_disponible } = req.body;
  try {
    await db.query(
      'UPDATE users SET gains_totaux = ?, solde_disponible = ? WHERE id = ?',
      [gains_totaux, solde_disponible, req.params.id]
    );
    res.json({ success: true, message: 'Gains mis à jour' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/admin/sales - Toutes les ventes
router.get('/sales', adminMiddleware, async (req, res) => {
  try {
    const { statut, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = `SELECT s.*, u.nom as affilié_nom, u.prenom as affilié_prenom
                 FROM sales s
                 LEFT JOIN users u ON s.user_id = u.id`;
    let params = [];

    if (statut) {
      query += ' WHERE s.statut = ?';
      params.push(statut);
    }

    query += ' ORDER BY s.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [sales] = await db.query(query, params);
    res.json({ success: true, sales });
  } catch (error) {
    console.error('Erreur ventes admin:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// POST /api/admin/sales - Ajouter une vente
router.post('/sales', adminMiddleware, async (req, res) => {
  const { nom_client, produit, montant, code_affilie } = req.body;

  if (!nom_client || !produit || !montant || !code_affilie) {
    return res.status(400).json({ success: false, message: 'Tous les champs sont requis' });
  }

  try {
    const [users] = await db.query('SELECT id FROM users WHERE code_affilie = ?', [code_affilie]);
    const user_id = users.length > 0 ? users[0].id : null;

    const [result] = await db.query(
      'INSERT INTO sales (nom_client, produit, montant, code_affilie, user_id) VALUES (?, ?, ?, ?, ?)',
      [nom_client, produit, montant, code_affilie, user_id]
    );

    res.status(201).json({ success: true, message: 'Vente ajoutée', sale_id: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// PATCH /api/admin/sales/:id/status - Valider ou refuser une vente
router.patch('/sales/:id/status', adminMiddleware, async (req, res) => {
  const { statut } = req.body;

  if (!['valide', 'refuse', 'en_attente'].includes(statut)) {
    return res.status(400).json({ success: false, message: 'Statut invalide' });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [[sale]] = await conn.query('SELECT * FROM sales WHERE id = ?', [req.params.id]);
    if (!sale) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Vente non trouvée' });
    }

    const oldStatus = sale.statut;
    await conn.query('UPDATE sales SET statut = ? WHERE id = ?', [statut, req.params.id]);

    // Si on valide une vente qui n'était pas encore validée
    if (statut === 'valide' && oldStatus !== 'valide' && sale.user_id) {
      const commission = parseFloat(process.env.COMMISSION_AMOUNT) || 500;

      await conn.query(
        'INSERT INTO commissions (user_id, sale_id, montant, statut) VALUES (?, ?, ?, ?)',
        [sale.user_id, sale.id, commission, 'paye']
      );

      await conn.query(
        `UPDATE users
         SET total_ventes = total_ventes + 1,
             gains_totaux = gains_totaux + ?,
             solde_disponible = solde_disponible + ?
         WHERE id = ?`,
        [commission, commission, sale.user_id]
      );
    }

    // Si on annule une vente précédemment validée
    if (statut === 'refuse' && oldStatus === 'valide' && sale.user_id) {
      const commission = parseFloat(process.env.COMMISSION_AMOUNT) || 500;

      await conn.query(
        "UPDATE commissions SET statut = 'annule' WHERE sale_id = ?",
        [sale.id]
      );

      await conn.query(
        `UPDATE users
         SET total_ventes = GREATEST(total_ventes - 1, 0),
             gains_totaux = GREATEST(gains_totaux - ?, 0),
             solde_disponible = GREATEST(solde_disponible - ?, 0)
         WHERE id = ?`,
        [commission, commission, sale.user_id]
      );
    }

    await conn.commit();
    res.json({ success: true, message: `Vente ${statut === 'valide' ? 'validée' : statut === 'refuse' ? 'refusée' : 'mise en attente'}` });
  } catch (error) {
    await conn.rollback();
    console.error('Erreur update statut vente:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  } finally {
    conn.release();
  }
});

module.exports = router;
