const db = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM cultures ORDER BY nom');
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Erreur serveur' }); }
};