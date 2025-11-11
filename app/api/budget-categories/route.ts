import { NextResponse, type NextRequest } from "next/server";
import pool from "@/lib/db";
import { getUserIdFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await pool.query(
      "SELECT * FROM budget_categories WHERE user_id = $1 ORDER BY name ASC",
      [userId]
    );

    return NextResponse.json(
      result.rows.map((row: any) => ({
        category_id: row.category_id,
        name: row.name,
        budget: typeof row.budget === "number" ? row.budget : parseFloat(row.budget || "0"),
        spent: 0, // frontend will handle calculation
      }))
    );
  } catch (error) {
    console.error("Error fetching budget categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as any;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const budgetRaw = body?.budget;
    const budget = typeof budgetRaw === "number" ? budgetRaw : parseFloat(String(budgetRaw || "0")) || 0;

    if (!name) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 }
      );
    }

    // Check for duplicates
    const existing = await pool.query(
      "SELECT category_id FROM budget_categories WHERE user_id = $1 AND LOWER(name) = LOWER($2)",
      [userId, name]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: "Category already exists" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO budget_categories (user_id, name, budget)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [userId, name, budget]
    );

    const row = result.rows[0];
    return NextResponse.json({
      category_id: row.category_id,
      name: row.name,
      budget: typeof row.budget === "number" ? row.budget : parseFloat(row.budget || "0"),
      spent: 0,
    });
  } catch (error) {
    console.error("Error adding budget category:", error);
    return NextResponse.json(
      { error: "Failed to add category" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("id");

    if (!categoryId) {
      return NextResponse.json(
        { error: "Category ID required" },
        { status: 400 }
      );
    }

    // Make sure there are no linked transactions before deleting
    const hasTransactions = await pool.query(
      `SELECT COUNT(*) as count FROM budget_transactions 
       WHERE user_id = $1 
       AND category = (SELECT name FROM budget_categories WHERE category_id = $2)`,
      [userId, categoryId]
    );

    const count = hasTransactions.rows?.[0]?.count ?? "0";
    if (parseInt(String(count), 10) > 0) {
      return NextResponse.json(
        { error: "Cannot delete category with existing transactions" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      "DELETE FROM budget_categories WHERE category_id = $1 AND user_id = $2 RETURNING *",
      [categoryId, userId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          error: "Category not found or you do not have permission to delete it",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deleted: result.rowCount });
  } catch (error) {
    console.error("Error deleting budget category:", error);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
