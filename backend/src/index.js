require('dotenv').config();

if (!process.env.STUDENT_EMAIL_DOMAINS) {
    console.error('Missing required env variable: STUDENT_EMAIL_DOMAINS')
    process.exit(1)
}

const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));