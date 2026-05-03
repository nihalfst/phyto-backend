const db = require('../config/db');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = [];
    const aujourd_hui   = new Date();

    // 1. Alertes non lues
    const [alertes] = await db.query(
      `SELECT * FROM alertes WHERE user_id=? AND statut='non_lu'
       ORDER BY created_at DESC`, [req.user.id]
    );
    alertes.forEach(a => {
      notifications.push({
        id:      `alerte_${a.id}`,
        type:    'danger',
        titre:   a.type.replace(/_/g,' '),
        message: a.message,
        date:    a.created_at,
        lu:      false,
      });
    });

    // 2. DAR expirant dans les 3 prochains jours
    const [traitements] = await db.query(
      `SELECT t.*, p.nom as parcelle, pr.nom as produit, pr.DAR
       FROM traitements t
       JOIN parcelles p ON t.parcelle_id=p.id
       JOIN produits_phytosanitaires pr ON t.produit_id=pr.id
       JOIN exploitations e ON p.exploitation_id=e.id
       WHERE e.user_id=? AND pr.DAR > 0`, [req.user.id]
    );

    traitements.forEach(t => {
      const dateApp   = new Date(t.date_application);
      const dateRecolte = new Date(dateApp);
      dateRecolte.setDate(dateRecolte.getDate() + parseInt(t.DAR));
      const diffJours = Math.ceil((dateRecolte - aujourd_hui) / (1000*60*60*24));

      if (diffJours >= 0 && diffJours <= 3) {
        notifications.push({
          id:      `dar_${t.id}`,
          type:    diffJours === 0 ? 'danger' : 'warn',
          titre:   diffJours === 0 ? 'DAR expiré aujourd\'hui !' : `DAR expire dans ${diffJours} jour(s)`,
          message: `${t.produit} sur ${t.parcelle} — Récolte possible le ${dateRecolte.toLocaleDateString('fr-FR')}`,
          date:    new Date(),
          lu:      false,
        });
      }
    });

    // 3. Trier par date
    notifications.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({
      notifications,
      total:    notifications.length,
      non_lues: notifications.filter(n => !n.lu).length,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

exports.marquerLu = async (req, res) => {
  try {
    await db.query(
      'UPDATE alertes SET statut=? WHERE user_id=?',
      ['lu', req.user.id]
    );
    res.json({ message: 'Notifications marquées comme lues' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};