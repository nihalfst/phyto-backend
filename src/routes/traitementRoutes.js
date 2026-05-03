const r    = require('express').Router();
const ctrl = require('../controllers/traitementController');
const auth = require('../middlewares/auth');
r.get('/',  auth, ctrl.getAll);
r.post('/', auth, ctrl.add);
module.exports = r;