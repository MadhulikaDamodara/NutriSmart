import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { savedAPI } from '../services/api'
import RecipeCard from '../components/recipe/RecipeCard'
import { Heart, Search, Loader2 } from 'lucide-react'

export default function SavedRecipesPage() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    savedAPI.getAll()
      .then(res => setRecipes(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = recipes.filter(r =>
    r.title?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="skeleton h-10 w-48 rounded-xl mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            <Heart className="h-8 w-8 text-red-500 fill-red-500" />
            Saved Recipes
          </h1>
          <p className="text-gray-500 mt-1">{recipes.length} recipe{recipes.length !== 1 ? 's' : ''} in your favorites</p>
        </div>
        {recipes.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" className="input pl-10 text-sm"
              placeholder="Search saved recipes..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        )}
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="h-12 w-12 text-red-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-700 mb-3">No saved recipes yet</h2>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto">
            Browse recipes and tap the heart icon to save your favorites here.
          </p>
          <Link to="/recipes" className="btn-primary px-8">Browse Recipes</Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-500">No recipes match "{search}"</p>
          <button onClick={() => setSearch('')} className="btn-outline mt-4 text-sm">Clear search</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(r => <RecipeCard key={r.id} recipe={r} />)}
        </div>
      )}
    </div>
  )
}
