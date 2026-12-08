import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { recipeAPI, savedAPI, reviewAPI, logAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import {
  Clock, Users, Heart, Star, Flame, ChevronLeft,
  Leaf, AlertCircle, CheckCircle, BookOpen, ShoppingBag, Droplets
} from 'lucide-react'

function NutritionBar({ label, value, unit, max, color }) {
  const pct = Math.min(100, ((value || 0) / max) * 100)
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-gray-600 font-medium">{label}</span>
        <span className="font-bold text-gray-900">{Math.round(value || 0)}{unit}</span>
      </div>
      <div className="nutrition-bar">
        <div className={`nutrition-bar-fill ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function HealthBadge({ condition }) {
  const config = {
    DIABETES: { label: 'Diabetes Friendly', color: 'bg-blue-100 text-blue-700', emoji: '🩺' },
    HYPERTENSION: { label: 'Heart Healthy', color: 'bg-red-100 text-red-700', emoji: '❤️' },
    HEART_DISEASE: { label: 'Heart Safe', color: 'bg-pink-100 text-pink-700', emoji: '💗' },
    OBESITY: { label: 'Weight Loss', color: 'bg-green-100 text-green-700', emoji: '⚖️' },
    PCOS: { label: 'PCOS Friendly', color: 'bg-purple-100 text-purple-700', emoji: '🌸' },
    ANEMIA: { label: 'Iron Rich', color: 'bg-orange-100 text-orange-700', emoji: '🔴' },
    KIDNEY_DISEASE: { label: 'Kidney Friendly', color: 'bg-teal-100 text-teal-700', emoji: '🫘' },
    THYROID: { label: 'Thyroid Friendly', color: 'bg-indigo-100 text-indigo-700', emoji: '🦋' },
  }
  const c = config[condition]
  if (!c) return null
  return (
    <span className={`badge ${c.color} text-xs`}>{c.emoji} {c.label}</span>
  )
}

export default function RecipeDetailPage() {
  const { id } = useParams()
  const { isLoggedIn } = useAuth()
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)
  const [reviews, setReviews] = useState([])
  const [logModal, setLogModal] = useState(false)
  const [mealType, setMealType] = useState('LUNCH')
  const [servings, setServings] = useState(1)
  const [newReview, setNewReview] = useState({ rating: 5, reviewText: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [activeTab, setActiveTab] = useState('ingredients')

  useEffect(() => {
    recipeAPI.getById(id)
      .then(res => setRecipe(res.data.data))
      .catch(() => toast.error('Recipe not found'))
      .finally(() => setLoading(false))

    if (isLoggedIn) {
      savedAPI.check(id).then(res => setSaved(res.data.data)).catch(() => {})
      reviewAPI.getAll(id).then(res => setReviews(res.data.data || [])).catch(() => {})
    }
  }, [id, isLoggedIn])

  const handleSave = async () => {
    if (!isLoggedIn) { toast.error('Please login to save'); return }
    try {
      if (saved) { await savedAPI.remove(id); setSaved(false); toast.success('Removed from favorites') }
      else { await savedAPI.save(id); setSaved(true); toast.success('Saved to favorites! ❤️') }
    } catch { toast.error('Something went wrong') }
  }

  const handleLogMeal = async () => {
    try {
      await logAPI.logMeal({ recipeId: parseInt(id), mealType, servings, date: new Date().toISOString().split('T')[0] })
      toast.success('Meal logged to tracker! 🎉')
      setLogModal(false)
    } catch { toast.error('Failed to log meal') }
  }

  const handleAddReview = async () => {
    if (!isLoggedIn) { toast.error('Please login to review'); return }
    if (!newReview.reviewText.trim()) { toast.error('Please write a review'); return }
    setSubmittingReview(true)
    try {
      const res = await reviewAPI.add(id, newReview)
      setReviews([res.data.data, ...reviews])
      setNewReview({ rating: 5, reviewText: '' })
      toast.success('Review added! ⭐')
    } catch (e) { toast.error(e.response?.data?.message || 'Could not add review') }
    finally { setSubmittingReview(false) }
  }

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="skeleton h-80 rounded-3xl mb-6" />
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="skeleton h-8 rounded-xl" />
          <div className="skeleton h-4 rounded-xl w-3/4" />
          <div className="skeleton h-48 rounded-xl" />
        </div>
        <div className="skeleton h-64 rounded-xl" />
      </div>
    </div>
  )

  if (!recipe) return (
    <div className="text-center py-24">
      <div className="text-6xl mb-4">😕</div>
      <p className="text-xl font-bold text-gray-700">Recipe not found</p>
      <Link to="/recipes" className="btn-primary mt-4">Browse Recipes</Link>
    </div>
  )

  const nd = recipe.nutritionData
  const suitableConditions = recipe.suitableFor?.split(',').filter(Boolean) || []
  const allergenFree = recipe.allergenFree?.split(',').filter(Boolean) || []

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 page-enter">
      {/* Back button */}
      <Link to="/recipes" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 mb-6 font-medium transition-colors">
        <ChevronLeft className="h-4 w-4" /> Back to Recipes
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hero image */}
          <div className="relative rounded-3xl overflow-hidden h-80 bg-gradient-to-br from-primary-50 to-emerald-50 shadow-card">
            {recipe.imageUrl ? (
              <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full text-7xl">🥗</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            {/* Floating badges on image */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
              <div className="flex flex-wrap gap-2">
                {recipe.isVegetarian && <span className="badge bg-green-500 text-white text-xs shadow-md">🌿 Vegetarian</span>}
                {recipe.isVegan && <span className="badge bg-emerald-500 text-white text-xs shadow-md">🌱 Vegan</span>}
                {recipe.isGlutenFree && <span className="badge bg-amber-500 text-white text-xs shadow-md">🌾 Gluten Free</span>}
                {recipe.isDairyFree && <span className="badge bg-blue-500 text-white text-xs shadow-md">🥛 Dairy Free</span>}
              </div>
              {recipe.healthScore > 0 && (
                <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold shadow-md ${recipe.healthScore >= 70 ? 'bg-green-500 text-white' : 'bg-amber-500 text-white'}`}>
                  <Leaf className="h-3.5 w-3.5" /> {Math.round(recipe.healthScore)}
                </div>
              )}
            </div>
          </div>

          {/* Title & Meta */}
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-3 leading-tight">{recipe.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
              {recipe.cookingTime > 0 && (
                <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl">
                  <Clock className="h-4 w-4 text-primary-500" /> {recipe.cookingTime} minutes
                </span>
              )}
              {recipe.servings > 0 && (
                <span className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl">
                  <Users className="h-4 w-4 text-primary-500" /> {recipe.servings} servings
                </span>
              )}
              {recipe.averageRating > 0 && (
                <span className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl text-amber-700">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {recipe.averageRating} ({recipe.reviewCount} reviews)
                </span>
              )}
              {recipe.cuisine && (
                <span className="bg-primary-50 text-primary-700 px-3 py-1.5 rounded-xl font-medium">{recipe.cuisine}</span>
              )}
              {recipe.difficulty && (
                <span className={`px-3 py-1.5 rounded-xl font-medium text-xs ${
                  recipe.difficulty === 'BEGINNER' ? 'bg-green-100 text-green-700' :
                  recipe.difficulty === 'INTERMEDIATE' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                }`}>{recipe.difficulty}</span>
              )}
            </div>

            {/* Health condition badges */}
            {suitableConditions.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {suitableConditions.map(c => <HealthBadge key={c} condition={c.trim()} />)}
              </div>
            )}

            {/* Summary */}
            {recipe.summary && (
              <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl">{recipe.summary}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <button onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all ${saved ? 'bg-red-50 border-red-400 text-red-600' : 'border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-500'}`}>
              <Heart className={`h-4 w-4 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
              {saved ? 'Saved ❤️' : 'Save Recipe'}
            </button>
            {isLoggedIn && (
              <button onClick={() => setLogModal(true)} className="btn-primary text-sm">
                <Flame className="h-4 w-4" /> Log to Tracker
              </button>
            )}
            {recipe.sourceUrl && (
              <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer"
                className="btn-secondary text-sm">
                <BookOpen className="h-4 w-4" /> View Source
              </a>
            )}
          </div>

          {/* Tabs: Ingredients | Instructions | Reviews */}
          <div>
            <div className="flex border-b border-gray-200 mb-6">
              {[
                { id: 'ingredients', label: '🧂 Ingredients', count: recipe.ingredients?.length },
                { id: 'instructions', label: '👨‍🍳 Instructions' },
                { id: 'reviews', label: '⭐ Reviews', count: reviews.length },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
                    activeTab === tab.id ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}>
                  {tab.label} {tab.count > 0 && <span className="ml-1 text-xs bg-gray-100 px-1.5 py-0.5 rounded-full">{tab.count}</span>}
                </button>
              ))}
            </div>

            {/* Ingredients Tab */}
            {activeTab === 'ingredients' && (
              <div className="animate-fade-in">
                {recipe.ingredients?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recipe.ingredients.map((ing, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-primary-50 transition-colors">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                          {ing.imageUrl ? (
                            <img src={ing.imageUrl} alt={ing.name} className="w-6 h-6 object-cover rounded" onError={e => e.target.style.display='none'} />
                          ) : <span className="text-base">🥄</span>}
                        </div>
                        <span className="text-sm text-gray-700 font-medium">
                          {ing.originalString || `${ing.amount} ${ing.unit} ${ing.name}`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No ingredients available.</p>
                )}
              </div>
            )}

            {/* Instructions Tab */}
            {activeTab === 'instructions' && (
              <div className="animate-fade-in">
                {recipe.instructions ? (
                  <div className="space-y-4">
                    {recipe.instructions.split('\n\n').filter(Boolean).map((step, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                        <div className="w-8 h-8 bg-primary-600 text-white rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">{i + 1}</div>
                        <p className="text-sm text-gray-700 leading-relaxed flex-1">{step.replace(/^\d+\.\s*/, '')}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No instructions available.</p>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="animate-fade-in space-y-4">
                {isLoggedIn && (
                  <div className="card border border-primary-100 bg-primary-50/30">
                    <h4 className="font-semibold text-gray-900 mb-3">Write a Review</h4>
                    <div className="flex gap-1 mb-3">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => setNewReview({ ...newReview, rating: s })}
                          className={`text-2xl transition-transform hover:scale-110 ${s <= newReview.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</button>
                      ))}
                    </div>
                    <textarea className="input mb-3 resize-none" rows={3}
                      placeholder="Share your experience with this recipe..."
                      value={newReview.reviewText}
                      onChange={e => setNewReview({ ...newReview, reviewText: e.target.value })} />
                    <button onClick={handleAddReview} disabled={submittingReview} className="btn-primary text-sm">
                      {submittingReview ? 'Posting...' : 'Post Review'}
                    </button>
                  </div>
                )}

                {reviews.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">⭐</div>
                    <p className="text-gray-400">No reviews yet. Be the first!</p>
                  </div>
                ) : reviews.map(r => (
                  <div key={r.id} className="card">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {r.user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{r.user?.name || 'User'}</p>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(s => (
                            <span key={s} className={`text-sm ${s <= r.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.reviewText}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sidebar */}
        <div className="space-y-5">
          {/* Nutrition Card */}
          {nd && (
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" /> Nutrition Facts
                <span className="text-xs text-gray-400 font-normal ml-auto">per serving</span>
              </h3>

              {/* Calorie highlight */}
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl mb-5 border border-orange-100">
                <div className="text-4xl font-black text-orange-600">{Math.round(nd.calories || 0)}</div>
                <div className="text-xs text-gray-500 font-medium mt-0.5">CALORIES</div>
              </div>

              <div className="space-y-3.5">
                <NutritionBar label="Protein" value={nd.protein} unit="g" max={50} color="bg-blue-500" />
                <NutritionBar label="Carbohydrates" value={nd.carbohydrates} unit="g" max={100} color="bg-amber-500" />
                <NutritionBar label="Total Fat" value={nd.fats} unit="g" max={65} color="bg-red-400" />
                <NutritionBar label="Fiber" value={nd.fiber} unit="g" max={25} color="bg-green-500" />
                <NutritionBar label="Sugar" value={nd.sugar} unit="g" max={50} color="bg-pink-400" />
                {nd.sodium > 0 && <NutritionBar label="Sodium" value={nd.sodium} unit="mg" max={2000} color="bg-purple-400" />}
              </div>

              {/* Micronutrients */}
              {(nd.vitaminC > 0 || nd.calcium > 0 || nd.iron > 0) && (
                <div className="mt-5 pt-4 border-t border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Micronutrients</p>
                  <div className="grid grid-cols-2 gap-2">
                    {nd.vitaminC > 0 && <div className="text-center p-2 bg-orange-50 rounded-xl"><div className="font-bold text-orange-600 text-sm">{Math.round(nd.vitaminC)}mg</div><div className="text-[10px] text-gray-400">Vit. C</div></div>}
                    {nd.calcium > 0 && <div className="text-center p-2 bg-blue-50 rounded-xl"><div className="font-bold text-blue-600 text-sm">{Math.round(nd.calcium)}mg</div><div className="text-[10px] text-gray-400">Calcium</div></div>}
                    {nd.iron > 0 && <div className="text-center p-2 bg-red-50 rounded-xl"><div className="font-bold text-red-600 text-sm">{Math.round(nd.iron)}mg</div><div className="text-[10px] text-gray-400">Iron</div></div>}
                    {nd.potassium > 0 && <div className="text-center p-2 bg-purple-50 rounded-xl"><div className="font-bold text-purple-600 text-sm">{Math.round(nd.potassium)}mg</div><div className="text-[10px] text-gray-400">Potassium</div></div>}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Health Suitability Card */}
          {suitableConditions.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" /> Good For
              </h3>
              <div className="flex flex-wrap gap-2">
                {suitableConditions.map(c => <HealthBadge key={c} condition={c.trim()} />)}
              </div>
            </div>
          )}

          {/* Allergen Free Card */}
          {allergenFree.length > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-teal-500" /> Allergen Free
              </h3>
              <div className="flex flex-wrap gap-2">
                {allergenFree.map((a, i) => (
                  <span key={i} className="badge bg-teal-100 text-teal-700 text-xs">✓ No {a}</span>
                ))}
              </div>
            </div>
          )}

          {/* Eco Score */}
          {recipe.ecoScore > 0 && (
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Leaf className="h-4 w-4 text-green-500" /> Eco Score
              </h3>
              <div className="flex items-center gap-3">
                <div className="text-3xl font-black text-green-600">{Math.round(recipe.ecoScore)}</div>
                <div className="flex-1">
                  <div className="nutrition-bar">
                    <div className="nutrition-bar-fill bg-green-500" style={{ width: `${recipe.ecoScore}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Environmental impact score</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Log Meal Modal */}
      {logModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-slide-up">
            <h3 className="font-bold text-gray-900 text-lg mb-1">Log this meal</h3>
            <p className="text-gray-500 text-sm mb-5">Add to your nutrition tracker</p>

            <div className="mb-4">
              <label className="label">Meal Type</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: 'BREAKFAST', emoji: '🌅' },
                  { value: 'LUNCH', emoji: '☀️' },
                  { value: 'DINNER', emoji: '🌙' },
                  { value: 'SNACK', emoji: '🍎' },
                ].map(m => (
                  <button key={m.value} onClick={() => setMealType(m.value)}
                    className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all text-xs font-semibold ${mealType === m.value ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-100 text-gray-500 hover:border-gray-300'}`}>
                    <span className="text-lg">{m.emoji}</span>
                    {m.value.charAt(0) + m.value.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="label">Servings</label>
              <input type="number" className="input" min="0.5" max="10" step="0.5"
                value={servings} onChange={e => setServings(parseFloat(e.target.value))} />
              {nd?.calories && (
                <p className="text-xs text-gray-500 mt-1">
                  ≈ {Math.round(nd.calories * servings)} calories
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setLogModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleLogMeal} className="btn-primary flex-1 justify-center">Log Meal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
