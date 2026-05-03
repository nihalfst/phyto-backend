const db     = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { nom, email, mot_de_passe, role } = req.body;
    if (!nom || !email || !mot_de_passe)
      return res.status(400).json({ message: 'Champs manquants' });
    const [exist] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (exist.length > 0)
      return res.status(409).json({ message: 'Email déjà utilisé' });
    const hash = await bcrypt.hash(mot_de_passe, 10);
    await db.query(
      'INSERT INTO users (nom,email,mot_de_passe,role) VALUES (?,?,?,?)',
      [nom, email, hash, role || 'agriculteur']
    );
    res.status(201).json({ message: 'Compte créé avec succès' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    if (!email || !mot_de_passe)
      return res.status(400).json({ message: 'Champs manquants' });
    const [rows] = await db.query('SELECT * FROM users WHERE email=?', [email]);
    if (rows.length === 0)
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    const user  = rows[0];
    const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!valid)
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.json({
      token,
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};