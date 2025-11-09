import { NextResponse } from 'next/server';
import { Pool } from 'pg';

// Connect to PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function GET() {
  try {
    const result = await pool.query('SELECT NOW()');
    return NextResponse.json({
      success: true,
      message: 'Connected to PostgreSQL successfully!',
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to connect to database.',
      error: (error as Error).message,
    });
  }
}
