import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
	try {
		const res = await pool.query('SELECT * FROM categories ORDER BY name ASC')
		return NextResponse.json(res.rows)
	} catch (err) {
		console.error('Error fetching categories:', err)
		return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
	}
}

export async function POST(request: Request) {
	try {
		const body = await request.json()
		const name = body?.name
		if (!name) return NextResponse.json({ error: 'Missing name' }, { status: 400 })
		const res = await pool.query('INSERT INTO categories (name) VALUES ($1) RETURNING *', [name])
		return NextResponse.json(res.rows[0])
	} catch (err) {
		console.error('Error creating category:', err)
		return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
	}
}
