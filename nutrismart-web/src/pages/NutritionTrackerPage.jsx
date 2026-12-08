import React, { useEffect, useState } from 'react'
import { logAPI } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Flame, Droplets, Plus, Dumbbell, Wheat, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

const WATER_PRESETS = [
  { label: '☕ Small cup', ml: 150 },
  { label: '🥛 Glass', ml: 250 },
  { label: '💧 Large glass', ml: 350 },
  { label: '🍶 Bottle', ml: 500 },
  { label: '🧴 Large bottle', ml: 750 },
  { label: '⛽ Full 1L', ml: 1000 },
]

export default function NutritionTrackerPage() {
  const [todayLog, setTodayLog] = useState(null)
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)
  const [waterLogging, setWaterLogging] = useState(false)
  const [customWater, setCustomWater] = useState(250)
  const [activeWeekStat, setActiveWeekStat] = useState('calories')

  const fetchData = async () => {
    try {
      const [d, w] = await Promise.all([logAPI.getDaily(), logAPI.getWeekly()])
      setTodayLog(d.data.data)
      setWeeklyData((w.data.data || []).map(day => ({
        day: new Date(day.date).toLocaleDateString('en', { weekday: 'short' }),
        calories: Math.round(day.totalCalories || 0),
        protein: Math.round(day.totalProtein || 0),
        carbs: Math.round(day.totalCarbs || 0),
        fat: Math.round(day.totalFats || 0),
        water: parseFloat(((day.totalWaterMl || 0) / 1000).toFixed(1)),
      })))
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  const logWater = async (ml) => {
    setWaterLogging(true)
    try {
      await logAPI.logWater(ml)
      toast.success(`💧 ${ml}ml water logged!`)
      fetchData()
    } catch { toast.error('Failed to log water') }
    finally { setWaterLogging(false) }
  }

  const meals = todayLog?.meals?.filter(m => m.mealType !== 'WATER') || []
  const mealsByType = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'].map(type => ({
    type, emoji: type === 'BREAKFAST' ? '🌅' : type === 'LUNCH' ? '☀️' : type === 'DINNER' ? '🌙' : '🍎',
    meals: meals.filter(m => m.mealType === type),
    calories: meals.filter(m => m.mealType === type).reduce((s, m) => s + (m.caloriesConsumed || 0), 0),
  }))

  const statOptions = [
    { key: 'calories', label: 'Calories', color: '#22c55e', unit: 'kcal' },
    { key: 'protein', label: 'Protein', color: '#3b82f6', unit: 'g' },
    { key: 'carbs', label: 'Carbs', color: '#f59e0b', unit: 'g' },
    { key: 'water', label: 'Water', color: '#06b6d4', unit: 'L' },
  ]
  const activeStat = statOptions.find(s => s.key === activeWeekStat)

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-5">
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900">Nutrition Tracker</h1>
        <p className="text-gray-500 mt-1">Track your daily intake and monitor progress</p>
      </div>

      {/* Today's Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { emoji:'🔥', label:'Calories', value:`${Math.round(todayLog?.totalCalories||0)}`, unit:'kcal', bg:'bg-orange-50', color:'text-orange-600' },
          { emoji:'💪', label:'Protein', value:`${Math.round(todayLog?.totalProtein||0)}`, unit:'g', bg:'bg-blue-50', color:'text-blue-600' },
          { emoji:'🌾', label:'Carbs', value:`${Math.round(todayLog?.totalCarbs||0)}`, unit:'g', bg:'bg-amber-50', color:'text-amber-600' },
          { emoji:'🥑', label:'Fat', value:`${Math.round(todayLog?.totalFats||0)}`, unit:'g', bg:'bg-green-50', color:'text-green-600' },
        ].map((s,i) => (
          <div key={i} className={`card ${s.bg} border-0`}>
            <div className="text-2xl mb-2">{s.emoji}</div>
            <div className={`text-2xl font-black ${s.color}`}>{s.value}<span className="text-sm font-medium ml-1 text-gray-500">{s.unit}</span></div>
            <div className="text-xs text-gray-500 font-medium mt-0.5">{s.label} today</div>
          </div>
        ))}
      </div>

      {/* Water Tracker */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <Droplets className="h-5 w-5 text-cyan-500" /> Water Intake
          </h3>
          <div className="text-right">
            <span className="text-2xl font-black text-cyan-600">{((todayLog?.totalWaterMl||0)/1000).toFixed(1)}L</span>
            <span className="text-sm text-gray-400"> / 2.5L</span>
          </div>
        </div>

        {/* Water level visual */}
        <div className="relative h-4 bg-cyan-100 rounded-full overflow-hidden mb-5">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all duration-700"
            style={{ width: `${Math.min(100, ((todayLog?.totalWaterMl||0)/2500)*100)}%` }} />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
          {WATER_PRESETS.map(w => (
            <button key={w.ml} onClick={() => logWater(w.ml)} disabled={waterLogging}
              className="flex flex-col items-center gap-1 p-3 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 rounded-xl transition-all text-center group disabled:opacity-50">
              <span className="text-lg">{w.label.split(' ')[0]}</span>
              <span className="text-xs font-bold text-cyan-700">{w.ml}ml</span>
              <span className="text-[10px] text-cyan-500 hidden sm:block">{w.label.split(' ').slice(1).join(' ')}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <input type="number" className="input flex-1 text-sm" min={50} max={2000} step={50}
            value={customWater} onChange={e => setCustomWater(parseInt(e.target.value))}
            placeholder="Custom ml..." />
          <button onClick={() => logWater(customWater)} disabled={waterLogging}
            className="btn-primary text-sm px-5">
            <Plus className="h-4 w-4" /> Log {customWater}ml
          </button>
        </div>
      </div>

      {/* Weekly Chart */}
      {weeklyData.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-gray-900">Weekly Progress</h3>
              <p className="text-xs text-gray-400 mt-0.5">Last 7 days</p>
            </div>
            <div className="flex gap-1">
              {statOptions.map(s => (
                <button key={s.key} onClick={() => setActiveWeekStat(s.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeWeekStat === s.key ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', fontSize: '12px' }}
                formatter={(v) => [`${v} ${activeStat?.unit}`, activeStat?.label]} />
              <Bar dataKey={activeWeekStat} fill={activeStat?.color || '#22c55e'} radius={[6, 6, 0, 0]} name={activeStat?.label} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Meals by Type */}
      <div className="card">
        <h3 className="font-bold text-gray-900 mb-5">Today's Meals</h3>
        {meals.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-5xl mb-3">🍽️</div>
            <p className="text-gray-500 font-medium">No meals logged today</p>
            <p className="text-gray-400 text-sm mt-1">Open any recipe and tap "Log to Tracker" to add meals</p>
          </div>
        ) : (
          <div className="space-y-4">
            {mealsByType.filter(m => m.meals.length > 0).map(mealGroup => (
              <div key={mealGroup.type}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{mealGroup.emoji}</span>
                  <span className="font-semibold text-sm text-gray-700">{mealGroup.type}</span>
                  <span className="text-xs text-orange-600 font-bold ml-auto">
                    {Math.round(mealGroup.calories)} kcal
                  </span>
                </div>
                <div className="space-y-2 pl-7">
                  {mealGroup.meals.map((meal, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">
                          {meal.recipe?.title || 'Custom meal'}
                        </p>
                        <p className="text-xs text-gray-400">{meal.servingsConsumed} serving(s)</p>
                      </div>
                      <div className="text-right ml-4 flex-shrink-0">
                        <p className="text-sm font-bold text-orange-600">{Math.round(meal.caloriesConsumed || 0)} kcal</p>
                        <p className="text-xs text-blue-500">{Math.round(meal.proteinConsumed || 0)}g protein</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
