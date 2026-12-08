import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { recipeAPI, logAPI, userAPI } from '../services/api'
import RecipeCard from '../components/recipe/RecipeCard'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid
} from 'recharts'
import {
  Flame, Droplets, Dumbbell, Target, ChevronRight,
  Leaf, MessageCircle, Calendar, TrendingUp, ShoppingCart,
  Heart, Award, Zap, ArrowRight
} from 'lucide-react'

const MACRO_COLORS = ['#3b82f6', '#f59e0b', '#ef4444']

function StatCard({ emoji, label, value, sub, color, pct, bg }) {
  return (
    <div className={`card ${bg || ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${color}`}>
          {emoji}
        </div>
        {pct !== undefined && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${pct >= 100 ? 'bg-red-100 text-red-600' : pct >= 75 ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
            {Math.round(pct)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-black text-gray-900 mb-0.5">{value}</div>
      <div className="text-xs text-gray-500 font-medium">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
      {pct !== undefined && (
        <div className="mt-3 nutrition-bar">
          <div className={`nutrition-bar-fill transition-all duration-1000 ${pct >= 100 ? 'bg-red-500' : pct >= 75 ? 'bg-amber-500' : 'bg-green-500'}`}
            style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
      )}
    </div>
  )
}

function QuickAction({ emoji, label, desc, to, gradient }) {
  return (
    <Link to={to} className={`group relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${gradient} text-white transition-all duration-300 hover:scale-105 hover:shadow-lg`}>
      <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
      <div className="text-3xl mb-3">{emoji}</div>
      <p className="font-bold text-sm mb-1">{label}</p>
      <p className="text-white/70 text-xs leading-snug">{desc}</p>
      <ArrowRight className="h-4 w-4 mt-3 group-hover:translate-x-1 transition-transform" />
    </Link>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [todayLog, setTodayLog] = useState(null)
  const [weeklyData, setWeeklyData] = useState([])
  const [personalized, setPersonalized] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      userAPI.getProfile().catch(() => null),
      logAPI.getDaily().catch(() => null),
      logAPI.getWeekly().catch(() => null),
      recipeAPI.search({ page: 0, size: 4 }).catch(() => null),
    ]).then(([pRes, dRes, wRes, rRes]) => {
      if (pRes?.data?.success) setProfile(pRes.data.data)
      if (dRes?.data?.success) setTodayLog(dRes.data.data)
      if (wRes?.data?.data) {
        setWeeklyData(wRes.data.data.map(d => ({
          day: new Date(d.date).toLocaleDateString('en', { weekday: 'short' }),
          calories: Math.round(d.totalCalories || 0),
          protein: Math.round(d.totalProtein || 0),
          water: Math.round((d.totalWaterMl || 0) / 100) / 10,
        })))
      }
      if (rRes?.data?.data) setPersonalized(rRes.data.data.content?.slice(0, 4) || [])
    }).finally(() => setLoading(false))
  }, [])

  const calGoal = profile?.dailyCalorieTarget || 2000
  const calConsumed = todayLog?.totalCalories || 0
  const proteinGoal = profile?.dailyProteinTarget || 60
  const proteinConsumed = todayLog?.totalProtein || 0
  const waterGoal = profile?.dailyWaterTarget || 2500
  const waterConsumed = todayLog?.totalWaterMl || 0

  const macros = [
    { name: 'Protein', value: Math.round(proteinConsumed), color: '#3b82f6' },
    { name: 'Carbs', value: Math.round(todayLog?.totalCarbs || 0), color: '#f59e0b' },
    { name: 'Fat', value: Math.round(todayLog?.totalFats || 0), color: '#ef4444' },
  ]
  const hasMacros = macros.some(m => m.value > 0)

  const quickActions = [
    { emoji: '🤖', label: 'AI Chatbot', desc: 'Ask NutriBot anything', to: '/chatbot', gradient: 'from-purple-500 to-indigo-600' },
    { emoji: '📅', label: 'Meal Planner', desc: 'Plan your week with AI', to: '/meal-planner', gradient: 'from-blue-500 to-cyan-600' },
    { emoji: '📊', label: 'Nutrition Tracker', desc: 'Log meals & water', to: '/tracker', gradient: 'from-green-500 to-emerald-600' },
    { emoji: '🛒', label: 'Grocery List', desc: 'Smart shopping lists', to: '/grocery', gradient: 'from-orange-500 to-amber-600' },
    { emoji: '❤️', label: 'Saved Recipes', desc: 'Your favorites', to: '/saved', gradient: 'from-red-500 to-pink-600' },
    { emoji: '👤', label: 'Health Profile', desc: 'Update your info', to: '/profile-setup', gradient: 'from-teal-500 to-green-600' },
  ]

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="skeleton h-12 w-64 rounded-xl" />
      <div className="grid grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
      <div className="grid grid-cols-2 gap-5">{[...Array(2)].map((_, i) => <div key={i} className="skeleton h-56 rounded-2xl" />)}</div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">
            Hello, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 mt-1">Here's your health overview for today</p>
        </div>
        {!profile && (
          <Link to="/profile-setup"
            className="btn-primary text-sm">
            Setup Health Profile <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Profile Setup Banner */}
      {!profile && (
        <div className="mb-6 p-5 bg-gradient-to-r from-primary-600 to-emerald-600 rounded-2xl text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-3xl">⚡</div>
            <div>
              <p className="font-bold">Complete your health profile</p>
              <p className="text-primary-100 text-sm">Get personalized recipes, calorie targets, and AI recommendations</p>
            </div>
          </div>
          <Link to="/profile-setup" className="bg-white text-primary-700 font-bold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors whitespace-nowrap text-sm">
            Set Up Now →
          </Link>
        </div>
      )}

      {/* Today's Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <StatCard emoji="🔥" label="Calories Today" bg="bg-orange-50/50"
          value={`${Math.round(calConsumed)} kcal`}
          sub={`${Math.max(0, calGoal - calConsumed)} remaining`}
          pct={(calConsumed / calGoal) * 100} />
        <StatCard emoji="💪" label="Protein Today" bg="bg-blue-50/50"
          value={`${Math.round(proteinConsumed)}g`}
          sub={`Goal: ${proteinGoal}g`}
          pct={(proteinConsumed / proteinGoal) * 100} />
        <StatCard emoji="💧" label="Water Intake" bg="bg-cyan-50/50"
          value={`${(waterConsumed / 1000).toFixed(1)}L`}
          sub={`Goal: ${(waterGoal / 1000).toFixed(1)}L`}
          pct={(waterConsumed / waterGoal) * 100} />
      </div>

      {/* Charts Row */}
      {weeklyData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly calories chart */}
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900">Weekly Calorie Intake</h3>
                <p className="text-xs text-gray-400 mt-0.5">Last 7 days</p>
              </div>
              <TrendingUp className="h-5 w-5 text-primary-500" />
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                <Bar dataKey="calories" fill="#22c55e" radius={[6, 6, 0, 0]} name="Calories" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Today's macros pie */}
          <div className="card">
            <h3 className="font-bold text-gray-900 mb-1">Today's Macros</h3>
            <p className="text-xs text-gray-400 mb-4">Protein • Carbs • Fat</p>
            {hasMacros ? (
              <>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={macros} cx="50%" cy="50%" innerRadius={42} outerRadius={65} dataKey="value" paddingAngle={4} strokeWidth={0}>
                      {macros.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(v, n) => [`${v}g`, n]} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-1 mt-2">
                  {macros.map(m => (
                    <div key={m.name} className="text-center">
                      <div className="w-2.5 h-2.5 rounded-full mx-auto mb-1" style={{ background: m.color }} />
                      <div className="text-xs text-gray-400 font-medium">{m.name}</div>
                      <div className="text-sm font-bold text-gray-900">{m.value}g</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <div className="text-4xl mb-2">🍽️</div>
                <p className="text-sm">No meals logged today</p>
                <Link to="/tracker" className="text-xs text-primary-600 font-medium mt-1">Log a meal →</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-gray-900">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map(action => (
            <QuickAction key={action.to} {...action} />
          ))}
        </div>
      </div>

      {/* Today's Meals */}
      {todayLog?.meals?.filter(m => m.mealType !== 'WATER').length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-gray-900">Today's Meals</h2>
            <Link to="/tracker" className="text-sm text-primary-600 font-semibold hover:text-primary-700 flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {todayLog.meals.filter(m => m.mealType !== 'WATER').slice(0, 4).map((meal, i) => (
              <div key={i} className="card hover:shadow-card-hover transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-2xl">
                    {meal.mealType === 'BREAKFAST' ? '🌅' : meal.mealType === 'LUNCH' ? '☀️' : meal.mealType === 'DINNER' ? '🌙' : '🍎'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase">{meal.mealType}</p>
                    <p className="text-sm font-semibold text-gray-900 line-clamp-1">{meal.recipe?.title || 'Custom meal'}</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-orange-600 font-bold text-sm">{Math.round(meal.caloriesConsumed || 0)} kcal</span>
                  <span className="text-blue-600 text-xs font-medium">{Math.round(meal.proteinConsumed || 0)}g protein</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personalized Recipes */}
      {personalized.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-black text-gray-900">Recommended For You</h2>
              <p className="text-gray-500 text-sm mt-0.5">Based on your health profile</p>
            </div>
            <Link to="/recipes" className="text-sm text-primary-600 font-semibold hover:text-primary-700 flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {personalized.map(r => <RecipeCard key={r.id} recipe={r} />)}
          </div>
        </div>
      )}
    </div>
  )
}
