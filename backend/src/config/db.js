const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL });
client.connect().catch(err => console.warn('DB connection error:', err.message));
module.exports = client;
