const r    = require('express').Router();
const ctrl = require('../controllers/cultureController');
const auth = require('../middlewares/auth');
r.get('/', auth, ctrl.getAll);
module.exports = r;