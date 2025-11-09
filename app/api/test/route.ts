import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export async function GET() {
  const logs: string[] = [];
  const timestamp = new Date().toISOString();
  
  try {
    logs.push(`[${timestamp}] Test API endpoint called`);
    
    // First, check environment variables BEFORE trying to connect
    logs.push(`[${timestamp}] Checking environment variables...`);
    const databaseUrl = process.env.DATABASE_URL;
    const nodeEnv = process.env.NODE_ENV || 'development';
    
    logs.push(`[${timestamp}] NODE_ENV: ${nodeEnv}`);
    
    if (!databaseUrl) {
      logs.push(`[${timestamp}] ERROR: DATABASE_URL is not set in environment variables`);
      return NextResponse.json({
        success: false,
        message: 'DATABASE_URL environment variable is not set',
        timestamp,
        environment: {
          databaseUrl: 'Not set',
          nodeEnv: nodeEnv,
        },
        logs,
        troubleshooting: [
          'Make sure you have a .env file in the root of your project',
          'Add DATABASE_URL=your_connection_string to the .env file',
          'Restart your development server after adding the .env file',
          'Format: DATABASE_URL=postgresql://user:password@host:port/database',
        ],
      }, { status: 500 });
    }
    
    logs.push(`[${timestamp}] DATABASE_URL: Set (${databaseUrl.length} characters)`);
    
    // Validate DATABASE_URL format
    try {
      const url = new URL(databaseUrl);
      logs.push(`[${timestamp}] DATABASE_URL format: Valid`);
      logs.push(`[${timestamp}] Database host: ${url.hostname}`);
      logs.push(`[${timestamp}] Database port: ${url.port || '5432 (default)'}`);
      logs.push(`[${timestamp}] Database name: ${url.pathname.substring(1) || 'Not specified'}`);
    } catch (urlError) {
      logs.push(`[${timestamp}] WARNING: DATABASE_URL format may be invalid: ${(urlError as Error).message}`);
    }
    
    // Now try to connect to database
    logs.push(`[${timestamp}] Attempting database connection...`);
    
    const pool = new Pool({
      connectionString: databaseUrl,
      ssl: nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
      connectionTimeoutMillis: 10000, // 10 second timeout
    });
    
    try {
      // Test the connection
      const dbResult = await pool.query('SELECT NOW() as current_time, version() as db_version');
      
      logs.push(`[${timestamp}] ✓ Database connection successful!`);
      logs.push(`[${timestamp}] Database time: ${dbResult.rows[0].current_time}`);
      
      // Parse database version
      const dbVersion = dbResult.rows[0].db_version;
      const versionParts = dbVersion.split(' ');
      const version = versionParts.length >= 2 ? `${versionParts[0]} ${versionParts[1]}` : dbVersion;
      logs.push(`[${timestamp}] Database version: ${version}`);
      
      // Close the pool
      await pool.end();
      
      // Return success response with logs
      return NextResponse.json({
        success: true,
        message: 'Test API endpoint working correctly',
        timestamp,
        database: {
          connected: true,
          currentTime: dbResult.rows[0].current_time,
          version: version,
        },
        environment: {
          databaseUrl: 'Set',
          nodeEnv: nodeEnv,
        },
        logs,
      });
    } catch (dbError) {
      // Close pool on error
      await pool.end().catch(() => {});
      throw dbError;
    }
    
  } catch (error) {
    const errorMessage = (error as Error).message;
    logs.push(`[${timestamp}] ✗ Error: ${errorMessage}`);
    
    // Provide helpful error messages based on error type
    let troubleshooting: string[] = [];
    
    if (errorMessage.includes('ENOTFOUND')) {
      troubleshooting = [
        'DNS resolution failed - cannot find the database hostname',
        'Check if the DATABASE_URL hostname is correct',
        'Verify your database server is running and accessible',
        'If using a cloud database, check your network/firewall settings',
        'Make sure you have internet connection if using a remote database',
      ];
    } else if (errorMessage.includes('ECONNREFUSED')) {
      troubleshooting = [
        'Connection refused - database server is not accepting connections',
        'Check if the database server is running',
        'Verify the port number in DATABASE_URL is correct',
        'Check firewall settings',
      ];
    } else if (errorMessage.includes('timeout')) {
      troubleshooting = [
        'Connection timeout - database did not respond in time',
        'Check if the database server is running',
        'Verify network connectivity',
        'Check firewall settings',
        'The database might be overloaded or unreachable',
      ];
    } else if (errorMessage.includes('password') || errorMessage.includes('authentication')) {
      troubleshooting = [
        'Authentication failed',
        'Check if the username and password in DATABASE_URL are correct',
        'Verify database user has proper permissions',
      ];
    } else {
      troubleshooting = [
        'Check your DATABASE_URL format',
        'Verify the database server is running',
        'Check network connectivity',
        'Review server logs for more details',
      ];
    }
    
    console.error('Test API error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Test API encountered an error',
      timestamp,
      error: errorMessage,
      errorType: errorMessage.includes('ENOTFOUND') ? 'DNS Resolution Error' : 
                 errorMessage.includes('ECONNREFUSED') ? 'Connection Refused' :
                 errorMessage.includes('timeout') ? 'Connection Timeout' :
                 'Unknown Error',
      logs,
      troubleshooting,
    }, { status: 500 });
  }
}

