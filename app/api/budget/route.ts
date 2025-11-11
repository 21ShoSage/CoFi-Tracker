import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/auth';


export async function GET(request: Request) {
  try {
  const userId = getUserIdFromRequest(request);
    if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }


    const result = await pool.query(
      'SELECT * FROM budget_settings WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({
        starting_balance: 0,
        start_date: new Date().toISOString().split('T')[0],
        end_date: ''
      });
    }

    return NextResponse.json({
      starting_balance: parseFloat(result.rows[0].starting_balance),
      start_date: result.rows[0].start_date,
      end_date: result.rows[0].end_date || ''
    });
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
  const userId = getUserIdFromRequest(request);
  if (!userId) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }


    // Check if budget exists
    const existing = await pool.query(
      'SELECT budget_id FROM budget_settings WHERE user_id = $1',
      [userId]
    );

    if (existing.rows.length > 0) {
      // Update existing budget
      const result = await pool.query(
        `UPDATE budget_settings 
         SET starting_balance = $1, start_date = $2, end_date = $3, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $4
         RETURNING *`,
        [starting_balance, start_date, end_date || null, userId]
      );
      return NextResponse.json({
        starting_balance: parseFloat(result.rows[0].starting_balance),
        start_date: result.rows[0].start_date,
        end_date: result.rows[0].end_date || ''
      });
    } else {
      // Create new budget
      const result = await pool.query(
        `INSERT INTO budget_settings (user_id, starting_balance, start_date, end_date)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [userId, starting_balance, start_date, end_date || null]
      );
      return NextResponse.json({
        starting_balance: parseFloat(result.rows[0].starting_balance),
        start_date: result.rows[0].start_date,
        end_date: result.rows[0].end_date || ''
      });
    }
  } catch (error) {
    console.error('Error saving budget:', error);
    return NextResponse.json(
      { error: 'Failed to save budget' },
      { status: 500 }
    );
  }
}