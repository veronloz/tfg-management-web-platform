const express = require('express');
const cors = require('cors');
require('dotenv').config();

if (!process.env.STUDENT_EMAIL_DOMAINS) {
    console.error('Missing required env variable: STUDENT_EMAIL_DOMAINS')
    process.exit(1)
}

const authRoutes = require('./routes/auth.routes');
const proposalRoutes = require('./routes/proposal.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const selectionRoutes = require('./routes/selection.routes');
const mentionRoutes = require('./routes/mention.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('im writing code'));
app.use('/api/auth', authRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/selections', selectionRoutes);
app.use('/api/professors', mentionRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));