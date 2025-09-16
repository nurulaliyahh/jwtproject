#!/usr/bin/env node
/**
 * Database Setup Helper
 * Provides options for setting up different database configurations
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

class DatabaseSetup {
    constructor() {
        this.envPath = path.join(__dirname, '../.env');
        this.envLocalPath = path.join(__dirname, '../.env.local');
        this.envBackupPath = path.join(__dirname, '../.env.backup');
    }

    async testRemoteMySQL() {
        console.log('\n🔍 Testing Remote MySQL Connection...');
        const config = {
            host: 'if.unismuh.ac.id',
            port: 3388,
            user: 'root',
            password: 'mariabejalar',
            database: 'aliya',
            connectTimeout: 10000,
            acquireTimeout: 10000
        };

        try {
            const connection = await mysql.createConnection(config);
            console.log('✅ Remote MySQL connection successful!');
            await connection.end();
            return true;
        } catch (error) {
            console.log('❌ Remote MySQL connection failed:');
            console.log(`   Error: ${error.message}`);
            return false;
        }
    }

    async testLocalMySQL() {
        console.log('\n🔍 Testing Local MySQL Connection...');
        const configs = [
            { host: 'localhost', port: 3306, user: 'root', password: '', database: 'aliya_local' },
            { host: 'localhost', port: 3306, user: 'root', password: 'root', database: 'aliya_local' },
            { host: 'localhost', port: 3306, user: 'root', password: 'password', database: 'aliya_local' },
            { host: '127.0.0.1', port: 3306, user: 'root', password: '', database: 'aliya_local' }
        ];

        for (const config of configs) {
            try {
                console.log(`   Trying: ${config.user}@${config.host}:${config.port} (password: ${config.password ? 'yes' : 'empty'})`);
                const connection = await mysql.createConnection({
                    ...config,
                    connectTimeout: 5000
                });
                
                // Try to create database if it doesn't exist
                await connection.execute(`CREATE DATABASE IF NOT EXISTS ${config.database}`);
                console.log('✅ Local MySQL connection successful!');
                console.log(`✅ Database '${config.database}' ready`);
                await connection.end();
                return config;
            } catch (error) {
                console.log(`   ❌ Failed: ${error.message}`);
            }
        }
        return null;
    }

    backupCurrentEnv() {
        if (fs.existsSync(this.envPath)) {
            fs.copyFileSync(this.envPath, this.envBackupPath);
            console.log('📋 Current .env backed up to .env.backup');
        }
    }

    setupEnvironment(dbType, config = null) {
        this.backupCurrentEnv();

        let dbUrl;
        switch (dbType) {
            case 'remote':
                dbUrl = 'mysql://root:mariabejalar@if.unismuh.ac.id:3388/aliya';
                break;
            case 'local':
                if (config) {
                    const password = config.password ? `:${config.password}` : '';
                    dbUrl = `mysql://${config.user}${password}@${config.host}:${config.port}/${config.database}`;
                } else {
                    dbUrl = 'mysql://root:@localhost:3306/aliya_local';
                }
                break;
            case 'sqlite':
                dbUrl = 'file:./dev.db';
                break;
            default:
                throw new Error('Invalid database type');
        }

        // Read template from .env.local
        let envContent = fs.readFileSync(this.envLocalPath, 'utf8');
        
        // Update DB_URL and uncomment the appropriate line
        const lines = envContent.split('\n').map(line => {
            if (line.startsWith('DB_URL=') || line.startsWith('# DB_URL=')) {
                return `DB_URL="${dbUrl}"`;
            }
            if (line.includes('DB_URL=') && line.startsWith('#')) {
                return line; // Keep other commented DB_URLs as reference
            }
            return line;
        });

        // Write to .env
        fs.writeFileSync(this.envPath, lines.join('\n'));
        console.log(`📝 Environment configured for ${dbType} database`);
        console.log(`   Database URL: ${dbUrl}`);
    }

    async run() {
        console.log('🚀 Adaptive JWT Auth - Database Setup Helper\n');

        // Test remote MySQL first
        const remoteWorks = await this.testRemoteMySQL();
        
        if (remoteWorks) {
            console.log('\n✅ Remote MySQL is accessible!');
            this.setupEnvironment('remote');
            console.log('\n🎉 Setup complete! You can now run:');
            console.log('   npx prisma migrate dev --name init');
            console.log('   npm start');
            return;
        }

        // Try local MySQL
        console.log('\n⚠️  Remote MySQL not accessible. Trying local MySQL...');
        const localConfig = await this.testLocalMySQL();
        
        if (localConfig) {
            console.log('\n✅ Local MySQL is accessible!');
            this.setupEnvironment('local', localConfig);
            console.log('\n🎉 Setup complete! You can now run:');
            console.log('   npx prisma migrate dev --name init');
            console.log('   npm start');
            return;
        }

        // Fallback to SQLite
        console.log('\n⚠️  No MySQL server accessible. Falling back to SQLite...');
        this.setupEnvironment('sqlite');
        console.log('\n🎉 Setup complete with SQLite! You can now run:');
        console.log('   npx prisma migrate dev --name init');
        console.log('   npm start');
        console.log('\n💡 To use MySQL later:');
        console.log('   1. Install MySQL/XAMPP/WAMP/MAMP');
        console.log('   2. Start MySQL server');
        console.log('   3. Run this script again');
    }
}

// Run if called directly
if (require.main === module) {
    const setup = new DatabaseSetup();
    setup.run().catch(console.error);
}

module.exports = DatabaseSetup;
