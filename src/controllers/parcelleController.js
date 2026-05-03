const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.nom as culture_nom, e.nom as exploitation_nom
       FROM parcelles p
       LEFT JOIN cultures c ON p.culture_id=c.id
       LEFT JOIN exploitations e ON p.exploitation_id=e.id
       WHERE e.user_id=?
       ORDER BY p.created_at DESC`, [req.user.id]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};

exports.add = async (req, res) => {
  try {
    const { exploitation_id, nom, surface, culture_id, gps_lat, gps_lng } = req.body;
    if (!exploitation_id || !nom || !surface)
      return res.status(400).json({ message: 'Champs manquants' });
    await db.query(
      'INSERT INTO parcelles (exploitation_id,nom,surface,culture_id,gps_lat,gps_lng) VALUES (?,?,?,?,?,?)',
      [exploitation_id, nom, surface, culture_id||null, gps_lat||null, gps_lng||null]
    );
    res.status(201).json({ message: 'Parcelle ajoutée' });
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};