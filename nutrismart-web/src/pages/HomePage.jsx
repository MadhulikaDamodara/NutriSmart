import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, Zap, Heart, BarChart2, MessageCircle,
  ChevronRight, Leaf, Shield, Star, TrendingUp,
  Users, Award, ArrowRight, Flame, Clock
} from 'lucide-react'
import { recipeAPI } from '../services/api'
import RecipeCard from '../components/recipe/RecipeCard'
import { useAuth } from '../context/AuthContext'

const HEALTH_CONDITIONS = [
  { label: 'Diabetes', emoji: '🩺', condition: 'DIABETES', color: 'from-blue-400 to-blue-600', desc: 'Low sugar recipes' },
  { label: 'Hypertension', emoji: '❤️', condition: 'HYPERTENSION', color: 'from-red-400 to-red-600', desc: 'Low sodium meals' },
  { label: 'Heart Disease', emoji: '💗', condition: 'HEART_DISEASE', color: 'from-pink-400 to-pink-600', desc: 'Heart healthy' },
  { label: 'Weight Loss', emoji: '⚖️', condition: 'OBESITY', color: 'from-green-400 to-green-600', desc: 'Low calorie' },
  { label: 'PCOS', emoji: '🌸', condition: 'PCOS', color: 'from-purple-400 to-purple-600', desc: 'Anti-inflammatory' },
  { label: 'Anemia', emoji: '🔴', condition: 'ANEMIA', color: 'from-orange-400 to-orange-600', desc: 'Iron rich meals' },
  { label: 'Kidney Care', emoji: '🫘', condition: 'KIDNEY_DISEASE', color: 'from-teal-400 to-teal-600', desc: 'Low potassium' },
  { label: 'Thyroid', emoji: '🦋', condition: 'THYROID', color: 'from-indigo-400 to-indigo-600', desc: 'Thyroid friendly' },
]

const FEATURES = [
  {
    icon: Zap, emoji: '⚡', title: 'AI-Powered Recommendations',
    desc: 'Get personalized recipes based on your health conditions, allergies, and nutritional goals — powered by Gemini AI.',
    color: 'text-yellow-500', bg: 'bg-yellow-50'
  },
  {
    icon: Heart, emoji: '❤️', title: 'Health-Condition Specific',
    desc: 'Recipes tailored for diabetes, hypertension, PCOS, anemia, kidney disease, and 10+ other conditions.',
    color: 'text-red-500', bg: 'bg-red-50'
  },
  {
    icon: BarChart2, emoji: '📊', title: 'Nutrition Tracking',
    desc: 'Track daily calories, protein, carbs, fats, and water intake with beautiful visual dashboards.',
    color: 'text-blue-500', bg: 'bg-blue-50'
  },
  {
    icon: MessageCircle, emoji: '🤖', title: 'AI Nutrition Chatbot',
    desc: 'Chat with NutriBot — your personal AI dietitian available 24/7 for nutrition advice and meal planning.',
    color: 'text-purple-500', bg: 'bg-purple-50'
  },
  {
    icon: TrendingUp, emoji: '📈', title: 'Smart Meal Planning',
    desc: 'Generate complete weekly meal plans with grocery lists, budget estimates, and nutritional balance.',
    color: 'text-green-500', bg: 'bg-green-50'
  },
  {
    icon: Shield, emoji: '🛡️', title: 'Allergy-Safe Filtering',
    desc: 'Filter out recipes with your allergens — milk, eggs, peanuts, gluten, seafood, soy, and more.',
    color: 'text-teal-500', bg: 'bg-teal-50'
  },
]

const STATS = [
  { number: '500+', label: 'Recipes', icon: '🥗' },
  { number: '10+', label: 'Health Conditions', icon: '🩺' },
  { number: '4', label: 'Recipe Sources', icon: '🌐' },
  { number: 'AI', label: 'Powered Chatbot', icon: '🤖' },
]

export default function HomePage() {
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [trending, setTrending] = useState([])
  const [healthiest, setHealthiest] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('trending')

  useEffect(() => {
    Promise.all([
      recipeAPI.search({ page: 0, size: 8 }),
      recipeAPI.search({ page: 1, size: 4 }),
    ]).then(([t, h]) => {
      setTrending(t.data.data?.content || [])
      setHealthiest(h.data.data?.content || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/recipes?query=${encodeURIComponent(searchQuery)}`)
  }

  const displayRecipes = activeTab === 'trending' ? trending : healthiest

  return (
    <div className="page-enter">
      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-emerald-900 text-white py-24 px-4">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-600/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-600/30 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-700/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium px-4 py-2 rounded-full mb-8">
            <Leaf className="h-4 w-4 text-primary-300" />
            AI-Powered Nutrition Platform
            <span className="ml-1 bg-primary-400/30 text-primary-200 text-xs px-2 py-0.5 rounded-full">NEW</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-tight">
            Eat Smart.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-300 to-emerald-300">
              Live Healthy.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/70 mb-12 max-w-2xl mx-auto leading-relaxed">
            Personalized recipes and AI-powered meal plans based on your health conditions,
            dietary needs, and nutritional goals. Your personal dietitian, available 24/7.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-10">
            <div className="relative flex gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/50" />
              <input
                type="text"
                placeholder="Search recipes, ingredients, cuisines..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 bg-transparent pl-10 pr-4 py-3 text-white placeholder-white/40 focus:outline-none text-base"
              />
              <button type="submit"
                className="bg-white text-primary-700 hover:bg-primary-50 font-semibold px-6 py-3 rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap">
                Search <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* CTA buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {!isLoggedIn && (
              <Link to="/register"
                className="bg-white text-primary-700 hover:bg-primary-50 font-bold px-8 py-3.5 rounded-xl transition-all shadow-xl hover:shadow-2xl inline-flex items-center gap-2">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link to="/recipes"
              className="border border-white/30 hover:border-white/50 hover:bg-white/10 text-white font-semibold px-8 py-3.5 rounded-xl transition-all inline-flex items-center gap-2">
              Browse Recipes <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-6 mt-16 pt-12 border-t border-white/10">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-black text-white">{stat.number}</div>
                <div className="text-xs text-white/50 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HEALTH CONDITIONS ===== */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="section-title">Recipes For Your Health</h2>
            <p className="section-subtitle">Specially curated recipes for 10+ health conditions</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {HEALTH_CONDITIONS.map(c => (
              <Link key={c.condition}
                to={`/recipes?condition=${c.condition}`}
                className="group flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-card transition-all duration-200">
                <div className={`w-12 h-12 bg-gradient-to-br ${c.color} rounded-xl flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform`}>
                  {c.emoji}
                </div>
                <p className="text-xs font-semibold text-gray-700 group-hover:text-primary-700 text-center leading-tight">{c.label}</p>
                <p className="text-[10px] text-gray-400 text-center hidden sm:block">{c.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-subtitle">Complete nutrition management powered by artificial intelligence</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="card hover:shadow-card-hover transition-all duration-300 group">
                <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <span className="text-2xl">{f.emoji}</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== RECIPES SHOWCASE ===== */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="section-title">Explore Recipes</h2>
              <p className="section-subtitle">Discover from our curated collection</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setActiveTab('trending')}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'trending' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  🔥 Trending
                </button>
                <button
                  onClick={() => setActiveTab('healthiest')}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'healthiest' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  🌿 Healthiest
                </button>
              </div>
              <Link to="/recipes" className="btn-outline text-sm py-2 px-4">
                View all <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="skeleton h-72 rounded-2xl" />
              ))}
            </div>
          ) : displayRecipes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {displayRecipes.map(recipe => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🥗</div>
              <p className="text-gray-500 font-medium">Recipes loading...</p>
              <p className="text-gray-400 text-sm mt-1">Make sure backend is running</p>
            </div>
          )}
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-16 px-4 bg-gradient-to-br from-primary-50 to-emerald-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="section-title">How NutriSmart Works</h2>
            <p className="section-subtitle">Get personalized nutrition in 3 simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', emoji: '👤', title: 'Set Up Your Profile', desc: 'Tell us about your age, weight, health conditions, allergies, and dietary goals.' },
              { step: '02', emoji: '🤖', title: 'AI Personalizes For You', desc: 'Our AI analyzes your profile and curates recipes specifically suited to your health needs.' },
              { step: '03', emoji: '🥗', title: 'Eat Healthy & Track Progress', desc: 'Follow your personalized meal plan, log meals, and track nutrition with beautiful dashboards.' },
            ].map((step, i) => (
              <div key={i} className="relative text-center">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-primary-300" />
                )}
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 shadow-lg">
                    {step.emoji}
                  </div>
                  <div className="text-xs font-bold text-primary-400 mb-2 tracking-widest">STEP {step.step}</div>
                  <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      {!isLoggedIn && (
        <section className="py-20 px-4 bg-gradient-to-r from-primary-600 via-primary-700 to-emerald-700">
          <div className="max-w-3xl mx-auto text-center">
            <div className="text-5xl mb-6">🥗</div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Start Your Health Journey Today
            </h2>
            <p className="text-primary-100 mb-10 text-lg">
              Join thousands of users eating smarter with AI-powered nutrition guidance.
              Free forever, no credit card required.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/register"
                className="bg-white text-primary-700 hover:bg-primary-50 font-bold px-10 py-4 rounded-xl transition-all shadow-xl hover:shadow-2xl text-lg inline-flex items-center gap-2">
                Create Free Account <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/recipes"
                className="border-2 border-white/40 text-white hover:bg-white/10 font-semibold px-8 py-4 rounded-xl transition-all inline-flex items-center gap-2">
                Browse Recipes <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
