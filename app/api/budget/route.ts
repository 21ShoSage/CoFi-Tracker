import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: Request) {
  try {
    // Get user_id from your auth system (adjust based on your auth implementation)
    // For now, using a placeholder - replace with actual auth
    const userId = 1; // TODO: Get from session/JWT

    const result = await pool.query(
      'SELECT * FROM budgets WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({
        starting_balance: 0,
        start_date: new Date().toISOString().split('T')[0],
        end_date: ''
      });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching budget:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budget' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { starting_balance, start_date, end_date } = await request.json();
    const userId = 1; // TODO: Get from session/JWT

    // Check if budget exists
    const existing = await pool.query(
      'SELECT id FROM budgets WHERE user_id = $1',
      [userId]
    );

    if (existing.rows.length > 0) {
      // Update existing budget
      const result = await pool.query(
        `UPDATE budgets 
         SET starting_balance = $1, start_date = $2, end_date = $3, updated_at = NOW()
         WHERE user_id = $4
         RETURNING *`,
        [starting_balance, start_date, end_date, userId]
      );
      return NextResponse.json(result.rows[0]);
    } else {
      // Create new budget
      const result = await pool.query(
        `INSERT INTO budgets (user_id, starting_balance, start_date, end_date)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [userId, starting_balance, start_date, end_date]
      );
      return NextResponse.json(result.rows[0]);
    }
  } catch (error) {
    console.error('Error saving budget:', error);
    return NextResponse.json(
      { error: 'Failed to save budget' },
      { status: 500 }
    );
  }
}