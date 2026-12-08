import React, { useEffect, useState } from 'react'
import { mealPlanAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ShoppingCart, CheckCircle2, Circle, RefreshCw, Loader2, Trash2, DollarSign } from 'lucide-react'

export default function GroceryListPage() {
  const [plans, setPlans] = useState([])
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [grocery, setGrocery] = useState(null)
  const [budget, setBudget] = useState(1000)
  const [loading, setLoading] = useState(false)
  const [checked, setChecked] = useState({})
  const [fetchingPlans, setFetchingPlans] = useState(true)

  useEffect(() => {
    mealPlanAPI.getAll()
      .then(res => {
        const p = res.data.data || []
        setPlans(p)
        if (p.length > 0) setSelectedPlan(String(p[0].id))
      })
      .catch(() => {})
      .finally(() => setFetchingPlans(false))
  }, [])

  const generateList = async () => {
    if (!selectedPlan) { toast.error('Select a meal plan first'); return }
    setLoading(true)
    setGrocery(null)
    setChecked({})
    try {
      const res = await mealPlanAPI.generateGrocery(selectedPlan, budget)
      const data = res.data.data
      let items = []
      try { items = JSON.parse(data.itemsJson || '[]') } catch {}
      setGrocery({ ...data, items })
      toast.success('Grocery list generated! 🛒')
    } catch { toast.error('Failed to generate grocery list') }
    finally { setLoading(false) }
  }

  const toggleItem = (i) => setChecked(prev => ({ ...prev, [i]: !prev[i] }))
  const checkAll = () => {
    if (grocery?.items) {
      const allChecked = grocery.items.every((_, i) => checked[i])
      const newChecked = {}
      grocery.items.forEach((_, i) => { newChecked[i] = !allChecked })
      setChecked(newChecked)
    }
  }

  const checkedCount = Object.values(checked).filter(Boolean).length
  const totalItems = grocery?.items?.length || 0
  const checkedCost = grocery?.items?.reduce((sum, item, i) => checked[i] ? sum + (item.estimatedCost || 0) : sum, 0) || 0
  const remainingCost = (grocery?.totalEstimatedCost || 0) - checkedCost
  const isOverBudget = (grocery?.totalEstimatedCost || 0) > budget

  // Group items by category
  const categorizeItem = (name) => {
    if (!name) return 'Other'
    const n = name.toLowerCase()
    if (n.includes('chicken') || n.includes('meat') || n.includes('fish') || n.includes('egg')) return '🥩 Proteins'
    if (n.includes('milk') || n.includes('yogurt') || n.includes('cheese') || n.includes('butter')) return '🥛 Dairy'
    if (n.includes('apple') || n.includes('banana') || n.includes('orange') || n.includes('tomato') || n.includes('onion') || n.includes('garlic') || n.includes('spinach') || n.includes('carrot')) return '🥦 Produce'
    if (n.includes('rice') || n.includes('wheat') || n.includes('flour') || n.includes('bread') || n.includes('pasta') || n.includes('oat')) return '🌾 Grains'
    if (n.includes('oil') || n.includes('salt') || n.includes('pepper') || n.includes('spice') || n.includes('cumin') || n.includes('turmeric')) return '🧂 Pantry'
    return '🛒 Other'
  }

  const groupedItems = grocery?.items?.reduce((groups, item, i) => {
    const cat = categorizeItem(item.name)
    if (!groups[cat]) groups[cat] = []
    groups[cat].push({ ...item, originalIndex: i })
    return groups
  }, {}) || {}

  if (fetchingPlans) return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="skeleton h-10 w-48 rounded-xl mb-6" />
      <div className="skeleton h-40 rounded-2xl" />
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <ShoppingCart className="h-8 w-8 text-primary-600" /> Grocery List
        </h1>
        <p className="text-gray-500 mt-1">Auto-generate a smart shopping list from your meal plan</p>
      </div>

      {/* Generator */}
      <div className="card mb-6">
        <h3 className="font-bold text-gray-900 mb-5">Generate Grocery List</h3>

        {plans.length === 0 ? (
          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 mb-4">
            <p className="text-sm text-amber-700">
              ⚠️ No meal plans found. <a href="/meal-planner" className="underline font-semibold">Create a meal plan first</a> to generate a grocery list.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="label">Select Meal Plan</label>
              <select className="input" value={selectedPlan || ''}
                onChange={e => setSelectedPlan(e.target.value)}>
                <option value="">Choose a plan...</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.planName} {p.isActive ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Weekly Budget (₹)</label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="number" className="input pl-9" min={0} step={100}
                  value={budget} onChange={e => setBudget(parseFloat(e.target.value))} />
              </div>
            </div>
          </div>
        )}

        <button onClick={generateList} disabled={loading || !selectedPlan || plans.length === 0}
          className="btn-primary w-full justify-center py-3.5 disabled:opacity-50">
          {loading
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating list...</>
            : <><RefreshCw className="h-4 w-4" /> Generate Grocery List</>
          }
        </button>
      </div>

      {/* Grocery List */}
      {grocery && (
        <div className="card">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900">{grocery.listName}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{totalItems} items total</p>
            </div>
            <button onClick={checkAll} className="btn-ghost text-sm">
              {checkedCount === totalItems ? 'Uncheck all' : 'Check all'}
            </button>
          </div>

          {/* Budget bar */}
          <div className={`mb-5 p-4 rounded-2xl border ${isOverBudget ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">
                Estimated Total: <span className={`font-black text-base ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>₹{Math.round(grocery.totalEstimatedCost || 0)}</span>
              </span>
              <span className="text-sm text-gray-500">Budget: ₹{budget}</span>
            </div>
            <div className="h-2.5 bg-white/70 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-700 ${isOverBudget ? 'bg-red-500' : 'bg-green-500'}`}
                style={{ width: `${Math.min(100, ((grocery.totalEstimatedCost || 0) / budget) * 100)}%` }} />
            </div>
            {isOverBudget && (
              <p className="text-xs text-red-600 font-medium mt-1.5">
                ⚠️ Over budget by ₹{Math.round((grocery.totalEstimatedCost || 0) - budget)}
              </p>
            )}
          </div>

          {/* Progress */}
          {totalItems > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span className="font-medium">{checkedCount} of {totalItems} items purchased</span>
                <span className="font-medium">{Math.round((checkedCount / totalItems) * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full transition-all duration-500"
                  style={{ width: `${(checkedCount / totalItems) * 100}%` }} />
              </div>
            </div>
          )}

          {/* Items by Category */}
          {totalItems === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No ingredients found. Try saving your meal plan with recipes first.</p>
          ) : (
            <div className="space-y-5">
              {Object.entries(groupedItems).map(([category, items]) => (
                <div key={category}>
                  <h4 className="text-sm font-bold text-gray-500 mb-2">{category}</h4>
                  <div className="space-y-2">
                    {items.map((item) => {
                      const idx = item.originalIndex
                      const isChecked = checked[idx]
                      return (
                        <div key={idx} onClick={() => toggleItem(idx)}
                          className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all select-none ${
                            isChecked ? 'bg-gray-50 opacity-60' : 'bg-white border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30'
                          }`}>
                          <div className="flex items-center gap-3">
                            {isChecked
                              ? <CheckCircle2 className="h-5 w-5 text-primary-500 flex-shrink-0" />
                              : <Circle className="h-5 w-5 text-gray-300 flex-shrink-0" />
                            }
                            <div>
                              <p className={`text-sm font-semibold ${isChecked ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-400">{item.quantity}</p>
                            </div>
                          </div>
                          <span className={`text-sm font-bold flex-shrink-0 ml-3 ${isChecked ? 'text-gray-300' : 'text-gray-600'}`}>
                            ₹{Math.round(item.estimatedCost || 0)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Completion Banner */}
          {checkedCount === totalItems && totalItems > 0 && (
            <div className="mt-5 p-4 bg-green-50 border border-green-200 rounded-xl text-center">
              <div className="text-3xl mb-2">🎉</div>
              <p className="font-bold text-green-700">Shopping complete!</p>
              <p className="text-sm text-green-600">All {totalItems} items purchased. Total spent: ₹{Math.round(grocery.totalEstimatedCost || 0)}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
