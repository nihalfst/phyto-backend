const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, p.nom as parcelle, pr.nom as produit, pr.dose_max, pr.DAR, pr.statut as produit_statut
       FROM traitements t
       JOIN parcelles p ON t.parcelle_id=p.id
       JOIN produits_phytosanitaires pr ON t.produit_id=pr.id
       ORDER BY t.created_at DESC`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};

exports.add = async (req, res) => {
  try {
    const { parcelle_id, produit_id, date_application, dose_utilisee, surface_traitee, maladie_ciblee, mode_application } = req.body;
    if (!parcelle_id || !produit_id || !date_application || !dose_utilisee || !surface_traitee)
      return res.status(400).json({ message: 'Champs manquants' });

    const [prod] = await db.query('SELECT * FROM produits_phytosanitaires WHERE id=?', [produit_id]);
    if (!prod[0]) return res.status(404).json({ message: 'Produit introuvable' });

    if (prod[0].statut === 'interdit') {
      await db.query('INSERT INTO alertes (user_id,type,message) VALUES (?,?,?)',
        [req.user.id, 'PRODUIT_INTERDIT', `Produit interdit: ${prod[0].nom}`]);
      return res.status(400).json({ message: `Produit "${prod[0].nom}" est interdit par ONSSA` });
    }

    if (parseFloat(dose_utilisee) > parseFloat(prod[0].dose_max)) {
      await db.query('INSERT INTO alertes (user_id,type,message) VALUES (?,?,?)',
        [req.user.id, 'DOSE_DEPASSEE', `Dose dépassée: ${prod[0].nom} (max: ${prod[0].dose_max} ${prod[0].unite_dose})`]);
      return res.status(400).json({ message: `Dose max dépassée. Maximum: ${prod[0].dose_max} ${prod[0].unite_dose}` });
    }

    await db.query(
      'INSERT INTO traitements (parcelle_id,produit_id,date_application,dose_utilisee,surface_traitee,maladie_ciblee,mode_application) VALUES (?,?,?,?,?,?,?)',
      [parcelle_id, produit_id, date_application, dose_utilisee, surface_traitee, maladie_ciblee||null, mode_application||null]
    );
    res.status(201).json({ message: 'Traitement enregistré avec succès' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};