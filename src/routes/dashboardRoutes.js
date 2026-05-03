const r    = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const auth = require('../middlewares/auth');
r.get('/', auth, ctrl.getStats);
module.exports = r;