import React, { useState, useEffect } from 'react'
import { mealPlanAPI, aiAPI, userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Calendar, Sparkles, Loader2, Save, ChevronRight, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const GOALS = ['WEIGHT_LOSS','WEIGHT_GAIN','MUSCLE_BUILDING','MAINTENANCE','SPORTS']
const CALORIE_PRESETS = [1200, 1500, 1800, 2000, 2200, 2500, 3000]

export default function MealPlannerPage() {
  const [profile, setProfile] = useState(null)
  const [calories, setCalories] = useState(2000)
  const [goal, setGoal] = useState('MAINTENANCE')
  const [aiPlan, setAiPlan] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedPlans, setSavedPlans] = useState([])
  const [activeTab, setActiveTab] = useState('generate')
  const navigate = useNavigate()

  useEffect(() => {
    userAPI.getProfile().then(res => {
      const p = res.data.data
      if (p) {
        setProfile(p)
        if (p.dailyCalorieTarget) setCalories(p.dailyCalorieTarget)
        if (p.goal) setGoal(p.goal)
      }
    }).catch(() => {})
    mealPlanAPI.getAll().then(res => setSavedPlans(res.data.data || [])).catch(() => {})
  }, [])

  const generate = async () => {
    setLoading(true)
    setAiPlan('')
    try {
      const res = await aiAPI.generateMealPlan({ targetCalories: calories, goal })
      setAiPlan(res.data.data)
      toast.success('AI meal plan generated! 🎉')
    } catch {
      toast.error('Failed to generate. Check your Gemini API key.')
    } finally { setLoading(false) }
  }

  const savePlan = async () => {
    if (!aiPlan) { toast.error('Generate a plan first'); return }
    setSaving(true)
    try {
      await mealPlanAPI.save({
        planName: `${goal.replace(/_/g,' ')} Plan – ${calories} cal`,
        planDataJson: JSON.stringify({ aiGenerated: aiPlan }),
        targetCalories: calories,
      })
      toast.success('Meal plan saved! ✅')
      const res = await mealPlanAPI.getAll()
      setSavedPlans(res.data.data || [])
    } catch { toast.error('Failed to save plan') }
    finally { setSaving(false) }
  }

  const generateGrocery = async (planId) => {
    try {
      await mealPlanAPI.generateGrocery(planId, 1000)
      toast.success('Grocery list generated!')
      navigate('/grocery')
    } catch { toast.error('Failed to generate grocery list') }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <Calendar className="h-8 w-8 text-primary-600" /> Meal Planner
        </h1>
        <p className="text-gray-500 mt-1">Generate AI-powered personalized weekly meal plans</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {[
          { id: 'generate', label: '✨ Generate Plan' },
          { id: 'saved', label: `📋 Saved Plans (${savedPlans.length})` },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all ${
              activeTab === tab.id ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'generate' && (
        <div>
          {/* Config */}
          <div className="card mb-6">
            <h3 className="font-bold text-gray-900 mb-5">Customize Your Plan</h3>

            <div className="mb-5">
              <label className="label">Daily Calorie Target</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {CALORIE_PRESETS.map(c => (
                  <button key={c} onClick={() => setCalories(c)}
                    className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                      calories === c ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-300'
                    }`}>
                    {c} kcal
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <input type="number" className="input w-36 text-sm" min={800} max={5000} step={50}
                  value={calories} onChange={e => setCalories(parseInt(e.target.value))} />
                <span className="text-sm text-gray-500">or enter custom value</span>
              </div>
            </div>

            <div className="mb-5">
              <label className="label">Your Goal</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {GOALS.map(g => (
                  <button key={g} onClick={() => setGoal(g)}
                    className={`p-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                      goal === g ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-300'
                    }`}>
                    {g.replace(/_/g,' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Profile health conditions */}
            {profile?.healthConditions && (
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 mb-5">
                <p className="text-sm text-blue-700">
                  <strong>🩺 Health conditions considered:</strong> {profile.healthConditions.replace(/,/g,', ')}
                </p>
              </div>
            )}
            {profile?.allergies && (
              <div className="p-4 bg-red-50 rounded-xl border border-red-100 mb-5">
                <p className="text-sm text-red-700">
                  <strong>⚠️ Allergens excluded:</strong> {profile.allergies.replace(/,/g,', ')}
                </p>
              </div>
            )}

            <button onClick={generate} disabled={loading}
              className="btn-primary w-full justify-center py-3.5 text-base">
              {loading
                ? <><Loader2 className="h-5 w-5 animate-spin" /> Generating your personalized plan...</>
                : <><Sparkles className="h-5 w-5" /> Generate AI Meal Plan</>
              }
            </button>
          </div>

          {/* Generated Plan */}
          {(aiPlan || loading) && (
            <div className="card">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary-500" />
                  Your 7-Day AI Meal Plan
                </h3>
                {aiPlan && (
                  <div className="flex gap-2">
                    <button onClick={generate} className="btn-ghost text-sm">
                      <RefreshCw className="h-4 w-4" /> Regenerate
                    </button>
                    <button onClick={savePlan} disabled={saving} className="btn-primary text-sm py-2 px-4">
                      {saving ? 'Saving...' : <><Save className="h-4 w-4" /> Save Plan</>}
                    </button>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="flex flex-col items-center py-16 gap-4 text-gray-400">
                  <Loader2 className="h-10 w-10 animate-spin text-primary-500" />
                  <p className="font-medium">AI is crafting your personalized 7-day plan...</p>
                  <p className="text-sm">Considering your health profile, allergies, and goals</p>
                </div>
              ) : (
                <div className="bg-gray-50 rounded-2xl p-6">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-sans">
                    {aiPlan}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* Tips */}
          {!aiPlan && !loading && (
            <div className="card bg-gradient-to-br from-primary-50 to-emerald-50 border-primary-100">
              <h3 className="font-bold text-primary-800 mb-3">💡 Tips for your meal plan</h3>
              <ul className="text-sm text-primary-700 space-y-2">
                {[
                  'Set up your health profile for a fully personalized plan tailored to your conditions',
                  'The AI considers your health conditions, allergies, and dietary preferences',
                  'After saving your plan, generate a grocery list from the Grocery section',
                  'Log each meal in the Nutrition Tracker to monitor your daily intake',
                  'Regenerate anytime to get a fresh plan with different recipe suggestions',
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-primary-500 mt-0.5 flex-shrink-0">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Saved Plans Tab */}
      {activeTab === 'saved' && (
        <div>
          {savedPlans.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">📋</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No saved plans yet</h3>
              <p className="text-gray-500 mb-6">Generate an AI meal plan and save it to see it here</p>
              <button onClick={() => setActiveTab('generate')} className="btn-primary">
                <Sparkles className="h-4 w-4" /> Generate a Plan
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedPlans.map(plan => (
                <div key={plan.id} className="card hover:shadow-card-hover transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-900">{plan.planName}</h3>
                        {plan.isActive && (
                          <span className="badge bg-green-100 text-green-700 text-xs">Active</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {plan.targetCalories && `${plan.targetCalories} calories/day • `}
                        Created {new Date(plan.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button onClick={() => generateGrocery(plan.id)}
                      className="btn-secondary text-sm py-2 px-3">
                      🛒 Grocery List
                    </button>
                  </div>
                  {plan.planDataJson && (() => {
                    try {
                      const data = JSON.parse(plan.planDataJson)
                      if (data.aiGenerated) {
                        return (
                          <div className="mt-4 bg-gray-50 rounded-xl p-4 max-h-32 overflow-hidden relative">
                            <pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">
                              {data.aiGenerated.substring(0, 300)}...
                            </pre>
                            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-gray-50 to-transparent" />
                          </div>
                        )
                      }
                    } catch {}
                    return null
                  })()}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
