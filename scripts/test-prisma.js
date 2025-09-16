const { getPrismaClient } = require('../src/config/database');
const logger = require('../src/utils/logger');

async function testPrismaConnection() {
  console.log('🔍 Testing Prisma Database Connection...\n');
  
  try {
    const prisma = getPrismaClient();
    
    console.log('📡 Attempting to connect with Prisma...');
    await prisma.$connect();
    console.log('✅ Prisma connection successful!\n');
    
    // Test raw query
    console.log('🔍 Testing raw SQL query...');
    const result = await prisma.$queryRaw`SELECT 1 + 1 as result`;
    console.log('✅ Raw query successful:', result);
    
    // Test database info
    console.log('\n📋 Database Information:');
    try {
      const dbInfo = await prisma.$queryRaw`
        SELECT 
          VERSION() as mysql_version,
          DATABASE() as current_database,
          USER() as current_user
      `;
      console.log('   MySQL Version:', dbInfo[0].mysql_version);
      console.log('   Current Database:', dbInfo[0].current_database);
      console.log('   Current User:', dbInfo[0].current_user);
    } catch (infoError) {
      console.log('   Could not retrieve database info:', infoError.message);
    }
    
    // Check if our tables exist
    console.log('\n📊 Checking for existing tables...');
    try {
      const tables = await prisma.$queryRaw`
        SELECT TABLE_NAME 
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = DATABASE()
      `;
      
      if (tables.length > 0) {
        console.log('   Existing tables:');
        tables.forEach((table, index) => {
          console.log(`   ${index + 1}. ${table.TABLE_NAME}`);
        });
      } else {
        console.log('   No tables found - database is empty');
        console.log('   ℹ️  Run "npx prisma migrate dev" to create tables');
      }
    } catch (tablesError) {
      console.log('   Could not check tables:', tablesError.message);
    }
    
    await prisma.$disconnect();
    console.log('\n🎉 Prisma database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Prisma connection failed:');
    console.error('   Error:', error.message);
    
    if (error.code === 'P1001') {
      console.log('\n🔧 Database server is unreachable');
      console.log('   - Check if MySQL server is running');
      console.log('   - Verify host and port are correct');
      console.log('   - Check firewall settings');
    } else if (error.code === 'P1000') {
      console.log('\n🔧 Authentication failed');
      console.log('   - Check username and password');
      console.log('   - Verify user has database permissions');
    } else if (error.code === 'P1003') {
      console.log('\n🔧 Database does not exist');
      console.log('   - Ask admin to create database "aliya"');
      console.log('   - Or use a different database name');
    }
    
    console.log('\n💡 Alternative solutions:');
    console.log('   1. Use local MySQL database');
    console.log('   2. Use SQLite for development');
    console.log('   3. Contact database administrator');
  }
}

// Run the test
testPrismaConnection();
