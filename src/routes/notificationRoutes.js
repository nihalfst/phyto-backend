const r    = require('express').Router();
const ctrl = require('../controllers/notificationController');
const auth = require('../middlewares/auth');
r.get('/',     auth, ctrl.getNotifications);
r.put('/lire', auth, ctrl.marquerLu);
module.exports = r;