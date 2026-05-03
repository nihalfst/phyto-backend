const r    = require('express').Router();
const ctrl = require('../controllers/authController');
r.post('/register', ctrl.register);
r.post('/login',    ctrl.login);
module.exports = r;