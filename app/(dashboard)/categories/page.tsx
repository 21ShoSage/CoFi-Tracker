<<<<<<< HEAD
"use client";

import { useState, useEffect } from "react";
import { Trash2, Edit3, X, Check } from "lucide-react";

interface Category {
  id: number;
  name: string;
  color: string;
}

export default function CategoriesPage() {
  const colorOptions = [
    "#EF4444", // red
    "#F97316", // orange
    "#3B82F6", // blue
    "#8B5CF6", // purple
    "#EC4899", // pink
    "#10B981", // green
    "#F59E0B", // amber
  ];

  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [editingId, setEditingId] = useState<number | null>(null); // Track which category is being edited
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState(colorOptions[0]);

  // Load categories from localStorage on mount
  useEffect(() => {
    const storedCategories = localStorage.getItem("categories");
    if (storedCategories) {
      setCategories(JSON.parse(storedCategories));
    }
  }, []);

  // Save categories to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("categories", JSON.stringify(categories));
  }, [categories]);

  const addCategory = () => {
    if (!newCategory.trim()) {
      alert("Category name cannot be empty.");
      return;
    }
    const isDuplicate = categories.some(
      (cat) => cat.name.toLowerCase() === newCategory.trim().toLowerCase()
    );
    if (isDuplicate) {
      alert("A category with this name already exists.");
      return;
    }
    const category: Category = {
      id: Date.now(),
      name: newCategory.trim(),
      color: selectedColor,
    };
    setCategories((prev) => [...prev, category]);
    setNewCategory("");
  };

  const deleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  const clearAllCategories = () => {
    if (window.confirm("Are you sure you want to delete all categories?")) {
      setCategories([]);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditColor(category.color);
  };

  const saveEdit = () => {
    if (!editName.trim()) {
      alert("Category name cannot be empty.");
      return;
    }
    const isDuplicate = categories.some(
      (cat) =>
        cat.id !== editingId &&
        cat.name.toLowerCase() === editName.trim().toLowerCase()
    );
    if (isDuplicate) {
      alert("A category with this name already exists.");
      return;
    }
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === editingId ? { ...cat, name: editName.trim(), color: editColor } : cat
      )
    );
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  return (
    <main className="min-h-screen bg-[#fbf3ec] text-gray-900 p-8">
      <h1 className="text-3xl font-bold mb-6">Categories</h1>

      {/* Add Category Section */}
      <section className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
        <h2 className="text-lg font-semibold mb-4">Add New Category</h2>

        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <input
            type="text"
            placeholder="e.g., Groceries, Salary, Entertainment"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black"
          />

          {/* Color selector */}
          <div className="flex items-center gap-2">
            {colorOptions.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-7 h-7 rounded-full border-2 ${
                  selectedColor === color ? "border-black" : "border-transparent"
                }`}
                style={{ backgroundColor: color }}
                aria-label={`Select color ${color}`}
              ></button>
            ))}
          </div>

          <button
            onClick={addCategory}
            className="bg-black text-white rounded-md px-4 py-2 hover:opacity-90"
          >
            + Add Category
          </button>
        </div>
      </section>

      {/* Display Categories */}
      <section className="bg-white p-6 rounded-2xl shadow-sm border">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Your Categories</h2>
          {categories.length > 0 && (
            <button
              onClick={clearAllCategories}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Clear All
            </button>
          )}
        </div>

        {categories.length === 0 ? (
          <p className="text-gray-500 italic">No categories yet.</p>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-3">
              {categories.length} {categories.length === 1 ? "category" : "categories"}
            </p>

            <div className="flex flex-wrap gap-6">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-2 border-b pb-2 min-w-0">
                  {editingId === cat.id ? (
                    <>
                      {/* Edit Mode */}
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="border rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <div className="flex gap-1">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            onClick={() => setEditColor(color)}
                            className={`w-5 h-5 rounded-full border ${
                              editColor === color ? "border-black" : "border-transparent"
                            }`}
                            style={{ backgroundColor: color }}
                            aria-label={`Select color ${color}`}
                          ></button>
                        ))}
                      </div>
                      <button
                        onClick={saveEdit}
                        className="text-green-500 hover:text-green-700"
                        aria-label="Save edit"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="text-gray-500 hover:text-gray-700"
                        aria-label="Cancel edit"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <>
                      {/* View Mode */}
                      <div
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      ></div>
                      <span className="font-medium">{cat.name}</span>
                      <button
                        onClick={() => startEdit(cat)}
                        className="text-blue-500 hover:text-blue-700"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="text-red-500 hover:text-red-700"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
=======
export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-[#fbf3ec] text-[#492520] p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#522a1f] mb-4">Categories</h1>
        <p className="text-[#7a4e41]">Categories page coming soon...</p>
      </div>
    </div>
>>>>>>> 1be381771cf1df0673784e9ac011eb1ee94f7707
  );
}
