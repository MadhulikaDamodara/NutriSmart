import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Users, Heart, Star, Flame, Leaf, ChefHat } from 'lucide-react'
import { savedAPI } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const difficultyConfig = {
  BEGINNER: { color: 'bg-green-100 text-green-700', label: 'Easy' },
  INTERMEDIATE: { color: 'bg-amber-100 text-amber-700', label: 'Medium' },
  ADVANCED: { color: 'bg-red-100 text-red-700', label: 'Hard' },
}

export default function RecipeCard({ recipe, showSave = true }) {
  const { isLoggedIn } = useAuth()
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (isLoggedIn && recipe?.id) {
      savedAPI.check(recipe.id).then(res => setSaved(res.data.data)).catch(() => {})
    }
  }, [recipe?.id, isLoggedIn])

  const handleSave = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isLoggedIn) { toast.error('Please login to save recipes'); return }
    setSaving(true)
    try {
      if (saved) {
        await savedAPI.remove(recipe.id)
        setSaved(false)
        toast.success('Removed from favorites')
      } else {
        await savedAPI.save(recipe.id)
        setSaved(true)
        toast.success('Saved to favorites! ❤️')
      }
    } catch { toast.error('Something went wrong') }
    finally { setSaving(false) }
  }

  const nd = recipe?.nutritionData
  const diff = difficultyConfig[recipe?.difficulty] || difficultyConfig.INTERMEDIATE
  const healthScore = recipe?.healthScore ? Math.round(recipe.healthScore) : null

  return (
    <Link to={`/recipes/${recipe.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover border border-gray-100 transition-all duration-300 hover:-translate-y-1">

      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-primary-50 to-emerald-50 overflow-hidden">
        {recipe.imageUrl && !imgError ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-5xl">🥗</span>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {recipe.isVegetarian && (
            <span className="badge bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm">🌿 Veg</span>
          )}
          {recipe.isVegan && (
            <span className="badge bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm">🌱 Vegan</span>
          )}
          {recipe.isGlutenFree && (
            <span className="badge bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm">🌾 GF</span>
          )}
        </div>

        {/* Save button */}
        {showSave && (
          <button
            onClick={handleSave}
            disabled={saving}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-200 ${saved ? 'bg-red-500 text-white scale-110' : 'bg-white/90 text-gray-400 hover:text-red-500 hover:bg-white'}`}>
            <Heart className={`h-4 w-4 ${saved ? 'fill-white' : ''}`} />
          </button>
        )}

        {/* Health score */}
        {healthScore > 0 && (
          <div className="absolute bottom-3 left-3">
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold shadow-sm ${healthScore >= 70 ? 'bg-green-500 text-white' : healthScore >= 50 ? 'bg-amber-500 text-white' : 'bg-gray-500 text-white'}`}>
              <Leaf className="h-2.5 w-2.5" />
              {healthScore}
            </div>
          </div>
        )}

        {/* Rating */}
        {recipe.averageRating > 0 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-[10px] font-semibold text-amber-600 shadow-sm">
            <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
            {recipe.averageRating}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
          {recipe.title}
        </h3>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          {recipe.cookingTime > 0 && (
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{recipe.cookingTime}m</span>
          )}
          {recipe.servings > 0 && (
            <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{recipe.servings}</span>
          )}
          {recipe.cuisine && (
            <span className="text-gray-400">• {recipe.cuisine}</span>
          )}
        </div>

        {/* Nutrition & Difficulty */}
        <div className="flex items-center justify-between">
          {nd?.calories > 0 ? (
            <span className="flex items-center gap-1 bg-orange-50 text-orange-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
              <Flame className="h-3 w-3" />
              {Math.round(nd.calories)} kcal
            </span>
          ) : <span />}

          <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${diff.color}`}>
            {diff.label}
          </span>
        </div>

        {/* Protein badge if notable */}
        {nd?.protein > 20 && (
          <div className="mt-2">
            <span className="badge-blue text-[10px]">💪 High Protein</span>
          </div>
        )}
      </div>
    </Link>
  )
}
