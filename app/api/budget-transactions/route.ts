import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserIdFromRequest } from '@/lib/auth';


export async function GET(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const result = await pool.query(
      `SELECT * FROM budget_transactions 
       WHERE user_id = $1 
       ORDER BY date DESC, created_at DESC`,
      [userId]
    );

    return NextResponse.json(result.rows.map(row => ({
      transaction_id: row.transaction_id,
      date: row.date,
      type: row.type,
      category: row.category,
      amount: parseFloat(row.amount),
      method: row.method || '',
      notes: row.notes || '',
      status: row.status || 'completed'
    })));
  } catch (error) {
    console.error('Error fetching budget transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { date, type, category, amount, method, notes, status } = await request.json();
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Validate required fields
    if (!date || !type || !category || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: date, type, category, and amount are required' },
        { status: 400 }
      );
    }

    // Validate type
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json(
        { error: 'Type must be either "income" or "expense"' },
        { status: 400 }
      );
    }

    // Validate amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    // Validate status
    const validStatus = status || 'completed';
    if (validStatus !== 'completed' && validStatus !== 'pending') {
      return NextResponse.json(
        { error: 'Status must be either "completed" or "pending"' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO budget_transactions (user_id, date, type, category, amount, method, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [userId, date, type, category.trim(), parsedAmount, method || '', notes || '', validStatus]
    );

    return NextResponse.json({
      transaction_id: result.rows[0].transaction_id,
      date: result.rows[0].date,
      type: result.rows[0].type,
      category: result.rows[0].category,
      amount: parseFloat(result.rows[0].amount),
      method: result.rows[0].method || '',
      notes: result.rows[0].notes || '',
      status: result.rows[0].status || 'completed'
    });
  } catch (error) {
    console.error('Error adding budget transaction:', error);
    
    // Check for specific database errors
    if (error instanceof Error) {
      // Handle date format errors
      if (error.message.includes('invalid input syntax for type date')) {
        return NextResponse.json(
          { error: 'Invalid date format. Please use YYYY-MM-DD' },
          { status: 400 }
        );
      }
      
      // Handle numeric errors
      if (error.message.includes('invalid input syntax for type numeric')) {
        return NextResponse.json(
          { error: 'Invalid amount format' },
          { status: 400 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to add transaction' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { transaction_id, date, type, category, amount, method, notes, status } = await request.json();
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!transaction_id) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (date !== undefined) {
      updates.push(`date = $${paramCount++}`);
      values.push(date);
    }
    if (type !== undefined) {
      if (type !== 'income' && type !== 'expense') {
        return NextResponse.json(
          { error: 'Type must be either "income" or "expense"' },
          { status: 400 }
        );
      }
      updates.push(`type = $${paramCount++}`);
      values.push(type);
    }
    if (category !== undefined) {
      updates.push(`category = $${paramCount++}`);
      values.push(category.trim());
    }
    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return NextResponse.json(
          { error: 'Amount must be a positive number' },
          { status: 400 }
        );
      }
      updates.push(`amount = $${paramCount++}`);
      values.push(parsedAmount);
    }
    if (method !== undefined) {
      updates.push(`method = $${paramCount++}`);
      values.push(method);
    }
    if (notes !== undefined) {
      updates.push(`notes = $${paramCount++}`);
      values.push(notes);
    }
    if (status !== undefined) {
      if (status !== 'completed' && status !== 'pending') {
        return NextResponse.json(
          { error: 'Status must be either "completed" or "pending"' },
          { status: 400 }
        );
      }
      updates.push(`status = $${paramCount++}`);
      values.push(status);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(transaction_id, userId);

    const query = `
      UPDATE budget_transactions 
      SET ${updates.join(', ')}
      WHERE transaction_id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Transaction not found or you do not have permission to update it' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      transaction_id: result.rows[0].transaction_id,
      date: result.rows[0].date,
      type: result.rows[0].type,
      category: result.rows[0].category,
      amount: parseFloat(result.rows[0].amount),
      method: result.rows[0].method || '',
      notes: result.rows[0].notes || '',
      status: result.rows[0].status || 'completed'
    });
  } catch (error) {
    console.error('Error updating budget transaction:', error);
    return NextResponse.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = getUserIdFromRequest(request);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!id) {
      return NextResponse.json(
        { error: 'Transaction ID required' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      'DELETE FROM budget_transactions WHERE transaction_id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Transaction not found or you do not have permission to delete it' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      deleted: result.rowCount,
      transaction_id: parseInt(id)
    });
  } catch (error) {
    console.error('Error deleting budget transaction:', error);
    return NextResponse.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    );
  }
}