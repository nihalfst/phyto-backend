const db = require('../config/db');

exports.getStats = async (req, res) => {
  try {
    const [[{ total_traitements }]] = await db.query('SELECT COUNT(*) as total_traitements FROM traitements');
    const [[{ total_alertes }]]     = await db.query('SELECT COUNT(*) as total_alertes FROM alertes WHERE user_id=?', [req.user.id]);
    const [[{ total_parcelles }]]   = await db.query(
      `SELECT COUNT(*) as total_parcelles FROM parcelles p
       JOIN exploitations e ON p.exploitation_id=e.id WHERE e.user_id=?`, [req.user.id]
    );
    const [derniers] = await db.query(
      `SELECT t.*, p.nom as parcelle, pr.nom as produit
       FROM traitements t
       JOIN parcelles p ON t.parcelle_id=p.id
       JOIN produits_phytosanitaires pr ON t.produit_id=pr.id
       ORDER BY t.created_at DESC LIMIT 5`
    );

    // Traitements par mois (6 derniers mois)
    const [parMois] = await db.query(
      `SELECT 
         DATE_FORMAT(date_application, '%Y-%m') as mois,
         DATE_FORMAT(date_application, '%b %Y')  as label,
         COUNT(*) as total
       FROM traitements
       WHERE date_application >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY mois, label
       ORDER BY mois ASC`
    );

    // Top 5 produits utilisés
    const [topProduits] = await db.query(
      `SELECT pr.nom as produit, COUNT(*) as total
       FROM traitements t
       JOIN produits_phytosanitaires pr ON t.produit_id=pr.id
       GROUP BY pr.nom
       ORDER BY total DESC
       LIMIT 5`
    );

    // Alertes par type
    const [alertesParType] = await db.query(
      `SELECT type, COUNT(*) as total
       FROM alertes WHERE user_id=?
       GROUP BY type`, [req.user.id]
    );

    // Traitements par culture
    const [parCulture] = await db.query(
      `SELECT c.nom as culture, COUNT(*) as total
       FROM traitements t
       JOIN parcelles p ON t.parcelle_id=p.id
       LEFT JOIN cultures c ON p.culture_id=c.id
       GROUP BY c.nom
       ORDER BY total DESC
       LIMIT 6`
    );

    res.json({
      total_traitements, total_alertes, total_parcelles,
      derniers, parMois, topProduits, alertesParType, parCulture
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};