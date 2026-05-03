const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM produits_phytosanitaires ORDER BY nom');
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM produits_phytosanitaires WHERE id=?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Produit introuvable' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};

exports.add = async (req, res) => {
  try {
    const { onssa_code, nom, matiere_active, statut, culture_autorisee, dose_max, unite_dose, DAR, mode_application } = req.body;
    if (!nom) return res.status(400).json({ message: 'Nom requis' });
    await db.query(
      'INSERT INTO produits_phytosanitaires (onssa_code,nom,matiere_active,statut,culture_autorisee,dose_max,unite_dose,DAR,mode_application) VALUES (?,?,?,?,?,?,?,?,?)',
      [onssa_code||null, nom, matiere_active||null, statut||'autorisé', culture_autorisee||null, dose_max||0, unite_dose||'L/ha', DAR||0, mode_application||null]
    );
    res.status(201).json({ message: 'Produit ajouté' });
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};