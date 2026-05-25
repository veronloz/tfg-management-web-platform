const fs = require('fs');
const path = require('path');

module.exports = async () => {
  const testDb = path.resolve(__dirname, '..', 'test.db');
  if (fs.existsSync(testDb)) {
    fs.unlinkSync(testDb);
  }
};
