import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
	try {
		const res = await pool.query('SELECT * FROM transactions ORDER BY created_at DESC')
		return NextResponse.json(res.rows)
	} catch (err) {
		console.error('Error fetching transactions:', err)
		return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 })
	}
}

export async function POST(request: Request) {
	try {
		const body = await request.json()
		// Basic validation
		if (!body || !body.amount) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
		const res = await pool.query(
			'INSERT INTO transactions (date, type, category, amount, method, notes, status) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
			[body.date || new Date().toISOString().split('T')[0], body.type || 'expense', body.category || '', body.amount, body.method || '', body.notes || '', body.status || 'completed']
		)
		return NextResponse.json(res.rows[0])
	} catch (err) {
		console.error('Error creating transaction:', err)
		return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 })
	}
}
