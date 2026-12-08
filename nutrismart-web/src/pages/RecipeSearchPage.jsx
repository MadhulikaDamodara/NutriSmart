import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { recipeAPI } from '../services/api'
import RecipeCard from '../components/recipe/RecipeCard'
import { Search, SlidersHorizontal, X, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'

const CUISINES = ['Indian', 'Chinese', 'Italian', 'Mexican', 'Thai', 'Japanese', 'Mediterranean', 'American', 'French', 'Greek']
const CATEGORIES = [
  { value: 'BREAKFAST', emoji: '🌅' }, { value: 'LUNCH', emoji: '☀️' },
  { value: 'DINNER', emoji: '🌙' }, { value: 'SNACK', emoji: '🍎' }, { value: 'DESSERT', emoji: '🍰' }
]
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']
const TIME_OPTIONS = [
  { label: '≤ 10 min', value: 10 }, { label: '≤ 20 min', value: 20 },
  { label: '≤ 30 min', value: 30 }, { label: '≤ 1 hour', value: 60 }
]
const CONDITIONS = [
  { label: 'Diabetes', value: 'DIABETES' }, { label: 'Hypertension', value: 'HYPERTENSION' },
  { label: 'Heart Disease', value: 'HEART_DISEASE' }, { label: 'Weight Loss', value: 'OBESITY' },
  { label: 'PCOS', value: 'PCOS' }, { label: 'Anemia', value: 'ANEMIA' },
  { label: 'Kidney Care', value: 'KIDNEY_DISEASE' }, { label: 'Thyroid', value: 'THYROID' },
]

function FilterChip({ label, active, onClick }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
        active ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'border-gray-200 text-gray-600 hover:border-primary-400 hover:text-primary-600 bg-white'
      }`}>
      {label}
    </button>
  )
}

export default function RecipeSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(false)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [page, setPage] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    cuisine: '', category: '', difficulty: '',
    maxTime: null, vegetarian: false, vegan: false, glutenFree: false, condition: ''
  })

  const fetchRecipes = useCallback(async (currentPage = 0) => {
    setLoading(true)
    try {
      const params = { page: currentPage, size: 12 }
      if (filters.query) params.query = filters.query
      if (filters.cuisine) params.cuisine = filters.cuisine
      if (filters.category) params.category = filters.category
      if (filters.difficulty) params.difficulty = filters.difficulty
      if (filters.maxTime) params.maxTime = filters.maxTime
      if (filters.vegetarian) params.vegetarian = true
      if (filters.vegan) params.vegan = true
      if (filters.glutenFree) params.glutenFree = true

      // Handle condition filter
      const condition = searchParams.get('condition') || filters.condition
      if (condition && !filters.query) params.query = condition.toLowerCase().replace(/_/g, ' ')

      const res = await recipeAPI.search(params)
      setRecipes(res.data.data?.content || [])
      setTotalPages(res.data.data?.totalPages || 0)
      setTotalElements(res.data.data?.totalElements || 0)
    } catch { setRecipes([]) }
    finally { setLoading(false) }
  }, [filters, searchParams])

  useEffect(() => { fetchRecipes(0); setPage(0) }, [filters])

  const setFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: prev[key] === value ? (typeof value === 'boolean' ? false : '') : value }))
  const toggleBool = (key) => setFilters(prev => ({ ...prev, [key]: !prev[key] }))
  const clearAll = () => setFilters({ query: '', cuisine: '', category: '', difficulty: '', maxTime: null, vegetarian: false, vegan: false, glutenFree: false, condition: '' })

  const hasActiveFilters = filters.cuisine || filters.category || filters.difficulty || filters.maxTime || filters.vegetarian || filters.vegan || filters.glutenFree

  const goToPage = (newPage) => { setPage(newPage); fetchRecipes(newPage); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-1">Find Recipes</h1>
        <p className="text-gray-500">Discover from {totalElements > 0 ? `${totalElements}+ ` : ''}healthy recipes</p>
      </div>

      {/* Search Bar */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input type="text" className="input pl-11"
            placeholder="Search recipes, ingredients, cuisines..."
            value={filters.query}
            onChange={e => setFilters({ ...filters, query: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && fetchRecipes(0)} />
          {filters.query && (
            <button onClick={() => setFilters({ ...filters, query: '' })}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button onClick={() => fetchRecipes(0)} className="btn-primary px-6">Search</button>
        <button onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${showFilters || hasActiveFilters ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-400 bg-white'}`}>
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasActiveFilters && <span className="w-2 h-2 bg-primary-600 rounded-full" />}
        </button>
      </div>

      {/* Quick condition filters */}
      <div className="flex gap-2 flex-wrap mb-5">
        {CONDITIONS.slice(0, 6).map(c => (
          <button key={c.value}
            onClick={() => setFilters({ ...filters, query: c.label.toLowerCase() })}
            className="px-3 py-1.5 bg-white border border-gray-200 hover:border-primary-400 hover:bg-primary-50 text-xs font-medium text-gray-600 rounded-full transition-all">
            {c.label}
          </button>
        ))}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Filters</h3>
            {hasActiveFilters && (
              <button onClick={clearAll} className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                <X className="h-3.5 w-3.5" /> Clear all
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Cuisine</p>
              <div className="flex flex-wrap gap-2">{CUISINES.map(c => <FilterChip key={c} label={c} active={filters.cuisine === c} onClick={() => setFilter('cuisine', c)} />)}</div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Meal Type</p>
              <div className="flex flex-wrap gap-2">{CATEGORIES.map(c => <FilterChip key={c.value} label={`${c.emoji} ${c.value}`} active={filters.category === c.value} onClick={() => setFilter('category', c.value)} />)}</div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Cooking Time</p>
              <div className="flex flex-wrap gap-2">{TIME_OPTIONS.map(t => <FilterChip key={t.value} label={t.label} active={filters.maxTime === t.value} onClick={() => setFilter('maxTime', t.value)} />)}</div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Difficulty</p>
              <div className="flex flex-wrap gap-2">{DIFFICULTIES.map(d => <FilterChip key={d} label={d} active={filters.difficulty === d} onClick={() => setFilter('difficulty', d)} />)}</div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2.5">Dietary</p>
              <div className="flex flex-wrap gap-2">
                <FilterChip label="🌿 Vegetarian" active={filters.vegetarian} onClick={() => toggleBool('vegetarian')} />
                <FilterChip label="🌱 Vegan" active={filters.vegan} onClick={() => toggleBool('vegan')} />
                <FilterChip label="🌾 Gluten Free" active={filters.glutenFree} onClick={() => toggleBool('glutenFree')} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(12)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
        </div>
      ) : recipes.length > 0 ? (
        <>
          <p className="text-sm text-gray-500 mb-4 font-medium">Showing {recipes.length} of {totalElements} recipes</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recipes.map(r => <RecipeCard key={r.id} recipe={r} />)}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <button onClick={() => goToPage(page - 1)} disabled={page === 0}
                className="btn-secondary py-2 px-3 disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" />
              </button>
              {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                const pageNum = i
                return (
                  <button key={pageNum} onClick={() => goToPage(pageNum)}
                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${page === pageNum ? 'bg-primary-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-400'}`}>
                    {pageNum + 1}
                  </button>
                )
              })}
              {totalPages > 7 && <span className="text-gray-400">...</span>}
              <button onClick={() => goToPage(page + 1)} disabled={page >= totalPages - 1}
                className="btn-secondary py-2 px-3 disabled:opacity-40">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-24">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-xl font-bold text-gray-700 mb-2">No recipes found</p>
          <p className="text-gray-500 mb-6">Try a different search or clear your filters</p>
          <button onClick={clearAll} className="btn-primary">Clear filters & try again</button>
        </div>
      )}
    </div>
  )
}
