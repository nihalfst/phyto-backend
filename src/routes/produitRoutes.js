const r    = require('express').Router();
const ctrl = require('../controllers/produitController');
const auth = require('../middlewares/auth');
r.get('/',     auth, ctrl.getAll);
r.get('/:id',  auth, ctrl.getOne);
r.post('/',    auth, ctrl.add);
module.exports = r;