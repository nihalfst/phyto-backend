const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, p.nom as parcelle, pr.nom as produit
       FROM traitements t
       JOIN parcelles p ON t.parcelle_id=p.id
       JOIN produits_phytosanitaires pr ON t.produit_id=pr.id
       ORDER BY t.date_application DESC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};