const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const proposalRoutes = require('./routes/proposal.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('im writing code'));
app.use('/api/auth', authRoutes);
app.use('/api/proposals', proposalRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));