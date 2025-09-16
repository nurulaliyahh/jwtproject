const mysql = require('mysql2/promise');
require('dotenv').config();

async function testMultipleConnections() {
  console.log('🔍 MySQL Connection Troubleshooting Tool\n');
  
  const configs = [
    {
      name: 'Original Configuration',
      host: 'if.unismuh.ac.id',
      port: 3388,
      user: 'root',
      password: 'mariabejalar',
      database: 'aliya'
    },
    {
      name: 'Without Database (Server Only)',
      host: 'if.unismuh.ac.id',
      port: 3388,
      user: 'root',
      password: 'mariabejalar'
      // No database specified
    },
    {
      name: 'Alternative User (if any)',
      host: 'if.unismuh.ac.id',
      port: 3388,
      user: 'aliya',  // Sometimes database name is also username
      password: 'mariabejalar',
      database: 'aliya'
    }
  ];
  
  for (const config of configs) {
    console.log(`\n🧪 Testing: ${config.name}`);
    console.log(`   Host: ${config.host}:${config.port}`);
    console.log(`   User: ${config.user}`);
    console.log(`   Database: ${config.database || 'not specified'}`);
    
    try {
      const connection = await mysql.createConnection(config);
      console.log('✅ CONNECTION SUCCESSFUL!');
      
      // Test basic query
      const [rows] = await connection.execute('SELECT 1 as test');
      console.log('✅ Query test passed');
      
      // Show databases if no specific database
      if (!config.database) {
        const [databases] = await connection.execute('SHOW DATABASES');
        console.log('📊 Available databases:');
        databases.forEach(db => {
          const dbName = db.Database;
          console.log(`   - ${dbName}`);
        });
      }
      
      await connection.end();
      
    } catch (error) {
      console.log(`❌ Connection failed: ${error.message}`);
      
      if (error.code === 'ER_ACCESS_DENIED_ERROR') {
        console.log('   → Username or password is incorrect');
      } else if (error.code === 'ER_BAD_DB_ERROR') {
        console.log('   → Database does not exist');
      } else if (error.code === 'ECONNREFUSED') {
        console.log('   → Server is not running or port is blocked');
      } else if (error.code === 'ENOTFOUND') {
        console.log('   → Hostname cannot be resolved');
      } else if (error.code === 'ETIMEDOUT') {
        console.log('   → Connection timeout - check firewall');
      }
    }
  }
  
  console.log('\n📋 Manual Testing Instructions:');
  console.log('You can also test manually using MySQL command line:');
  console.log('mysql -h if.unismuh.ac.id -P 3388 -u root -p');
  console.log('Enter password: mariabejalar');
  console.log('');
  console.log('Or using a GUI tool like:');
  console.log('- phpMyAdmin');
  console.log('- MySQL Workbench');
  console.log('- HeidiSQL');
  console.log('- DBeaver');
  
  console.log('\n🔧 Common Solutions:');
  console.log('1. Check if remote connections are allowed on MySQL server');
  console.log('2. Verify firewall allows connections on port 3388');
  console.log('3. Confirm the user has permission to connect from your IP');
  console.log('4. Ask the database administrator for correct credentials');
  console.log('5. Check if the database "aliya" exists');
}

// Run the troubleshooting
testMultipleConnections();
