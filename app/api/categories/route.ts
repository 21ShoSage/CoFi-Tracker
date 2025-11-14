import { NextResponse } from 'next/server'
import pool from '@/lib/db'

// 🟢 GET: Fetch all categories
export async function GET() {
  try {
    const res = await pool.query('SELECT * FROM categories ORDER BY name ASC')
    return NextResponse.json(res.rows)
  } catch (err) {
    console.error('Error fetching categories:', err)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}

// 🟢 POST: Add a new category (no type)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, color } = body

    if (!name) {
      return NextResponse.json({ error: 'Missing category name' }, { status: 400 })
    }

    // Prevent duplicates (case-insensitive)
    const existingCategory = await pool.query(
      'SELECT id FROM categories WHERE LOWER(name) = LOWER($1)',
      [name]
    )

    if (existingCategory.rows.length > 0) {
      return NextResponse.json({ error: 'Category already exists' }, { status: 409 })
    }

    const categoryColor = color || '#3B82F6'

    const result = await pool.query(
      'INSERT INTO categories (name, color) VALUES ($1, $2) RETURNING *',
      [name, categoryColor]
    )

    return NextResponse.json(result.rows[0])
  } catch (err) {
    console.error('Error creating category:', err)
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
  }
}

// 🟡 PUT: Update category
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, name, color } = body

    if (!id || !name) {
      return NextResponse.json({ error: 'Missing id or name' }, { status: 400 })
    }

    const result = await pool.query(
      'UPDATE categories SET name = $1, color = $2 WHERE id = $3 RETURNING *',
      [name, color, id]
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    return NextResponse.json(result.rows[0])
  } catch (err) {
    console.error('Error updating category:', err)
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 })
  }
}

// 🔴 DELETE: Remove category
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id])

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Error deleting category:', err)
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 })
  }
}
