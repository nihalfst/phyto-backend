require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

require('./config/db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(helmet());
app.use(morgan('dev'));

app.use('/api/auth',          require('./routes/authRoutes'));
app.use('/api/produits',      require('./routes/produitRoutes'));
app.use('/api/exploitations', require('./routes/exploitationRoutes'));
app.use('/api/parcelles',     require('./routes/parcelleRoutes'));
app.use('/api/traitements',   require('./routes/traitementRoutes'));
app.use('/api/dashboard',     require('./routes/dashboardRoutes'));
app.use('/api/alertes',       require('./routes/alerteRoutes'));
app.use('/api/journal',       require('./routes/journalRoutes'));
app.use('/api/cultures',      require('./routes/cultureRoutes'));

app.get('/', (req, res) => res.send('🌱 API PhytoApp OK'));
app.use((req, res) => res.status(404).json({ message: 'Route non trouvée' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend sur http://localhost:${PORT}`));
app.use('/api/notifications', require('./routes/notificationRoutes'));