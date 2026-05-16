const path = require('path');

process.env.DATABASE_URL = `file:${path.resolve(__dirname, '..', 'test.db')}`;
process.env.JWT_SECRET = 'test-secret-key';
process.env.STUDENT_EMAIL_DOMAINS = 'uab.cat,autonoma.cat';
