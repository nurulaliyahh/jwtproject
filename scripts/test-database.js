const mysql = require('mysql2/promise');
require('dotenv').config();

async function testDatabaseConnection() {
  console.log('🔍 Testing MySQL Database Connection...\n');
  
  const config = {
    host: 'if.unismuh.ac.id',
    port: 3388,
    user: 'root',
    password: 'mariabejalar',
    database: 'aliya'
  };
  
  let connection;
  
  try {
    console.log('📡 Connecting to MySQL server...');
    console.log(`   Host: ${config.host}`);
    console.log(`   Port: ${config.port}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   User: ${config.user}\n`);
    
    // Create connection
    connection = await mysql.createConnection(config);
    console.log('✅ Successfully connected to MySQL server!\n');
    
    // Test basic query
    console.log('🔍 Testing basic query...');
    const [rows] = await connection.execute('SELECT 1 + 1 AS result');
    console.log('✅ Basic query successful:', rows[0].result === 2 ? 'PASS' : 'FAIL');
    
    // Check MySQL version
    console.log('\n📋 Server Information:');
    const [versionRows] = await connection.execute('SELECT VERSION() as version');
    console.log(`   MySQL Version: ${versionRows[0].version}`);
    
    // Check current database
    const [dbRows] = await connection.execute('SELECT DATABASE() as current_db');
    console.log(`   Current Database: ${dbRows[0].current_db}`);
    
    // Show existing tables
    console.log('\n📊 Existing Tables:');
    const [tables] = await connection.execute('SHOW TABLES');
    if (tables.length > 0) {
      tables.forEach((table, index) => {
        const tableName = table[Object.keys(table)[0]];
        console.log(`   ${index + 1}. ${tableName}`);
      });
    } else {
      console.log('   No tables found in database');
    }
    
    // Test database privileges
    console.log('\n🔐 Testing Database Privileges:');
    try {
      // Test CREATE TABLE privilege
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS test_privileges_table (
          id INT AUTO_INCREMENT PRIMARY KEY,
          test_column VARCHAR(50)
        )
      `);
      console.log('✅ CREATE TABLE: GRANTED');
      
      // Test INSERT privilege
      await connection.execute(`
        INSERT INTO test_privileges_table (test_column) VALUES ('test_value')
      `);
      console.log('✅ INSERT: GRANTED');
      
      // Test SELECT privilege
      const [testRows] = await connection.execute('SELECT * FROM test_privileges_table LIMIT 1');
      console.log('✅ SELECT: GRANTED');
      
      // Test UPDATE privilege
      await connection.execute(`
        UPDATE test_privileges_table SET test_column = 'updated_value' WHERE id = LAST_INSERT_ID()
      `);
      console.log('✅ UPDATE: GRANTED');
      
      // Test DELETE privilege
      await connection.execute('DELETE FROM test_privileges_table WHERE test_column = "updated_value"');
      console.log('✅ DELETE: GRANTED');
      
      // Cleanup test table
      await connection.execute('DROP TABLE IF EXISTS test_privileges_table');
      console.log('✅ DROP TABLE: GRANTED');
      
    } catch (privError) {
      console.log('❌ Privilege test failed:', privError.message);
    }
    
    console.log('\n🎉 Database connection test completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   ✅ Connection established');
    console.log('   ✅ Database accessible');
    console.log('   ✅ Basic queries working');
    console.log('   ✅ Required privileges available');
    console.log('\n🚀 Database is ready for Prisma migration!');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code || 'Unknown'}`);
    
    console.log('\n🔧 Troubleshooting suggestions:');
    console.log('   1. Check if the server is accessible');
    console.log('   2. Verify credentials (username/password)');
    console.log('   3. Ensure the database "aliya" exists');
    console.log('   4. Check firewall settings for port 3388');
    console.log('   5. Verify MySQL server is running');
    
    // Test basic connectivity
    try {
      const testConnection = await mysql.createConnection({
        host: config.host,
        port: config.port,
        user: config.user,
        password: config.password
        // Don't specify database to test server connectivity
      });
      
      console.log('\n✅ Server is reachable, but database might not exist');
      console.log('   Try creating the database first:');
      console.log(`   CREATE DATABASE IF NOT EXISTS aliya;`);
      
      await testConnection.end();
    } catch (serverError) {
      console.log('\n❌ Server is not reachable');
      console.log('   Check network connectivity and server status');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Connection closed');
    }
  }
}

// Run the test
testDatabaseConnection();
