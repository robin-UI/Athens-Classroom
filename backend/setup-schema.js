const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'studentdb',
  user: process.env.DB_USER || 'studentuser',
  password: process.env.DB_PASSWORD || 'studentpassword',
});

async function setupSchema() {
  try {
    console.log('🔄 Setting up database schema...');
    
    const client = await pool.connect();
    
    // Read the init.sql file
    const initSqlPath = path.join(__dirname, 'init.sql');
    if (!fs.existsSync(initSqlPath)) {
      throw new Error('init.sql file not found. Please create it first.');
    }
    
    const sqlContent = fs.readFileSync(initSqlPath, 'utf8');
    
    // Execute the SQL
    await client.query(sqlContent);
    
    console.log('✅ Database schema created successfully!');
    
    // Verify tables were created
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('\n📋 Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`  ✅ ${row.table_name}`);
    });
    
    client.release();
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error setting up schema:', error.message);
    process.exit(1);
  }
}

setupSchema();