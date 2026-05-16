const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const proposalRoutes = require('./routes/proposal.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const selectionRoutes = require('./routes/selection.routes');
const mentionRoutes = require('./routes/mention.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => res.send('im writing code'));
app.use('/api/auth', authRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/selections', selectionRoutes);
app.use('/api/professors', mentionRoutes);

module.exports = app;
