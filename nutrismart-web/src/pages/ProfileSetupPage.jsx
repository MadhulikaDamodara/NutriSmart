import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { userAPI } from '../services/api'
import toast from 'react-hot-toast'
import { ChevronRight, ChevronLeft, Check } from 'lucide-react'

const CONDITIONS = ['DIABETES','HYPERTENSION','HEART_DISEASE','OBESITY','KIDNEY_DISEASE','FATTY_LIVER','PCOS','ANEMIA','THYROID']
const ALLERGIES = ['MILK','EGGS','PEANUTS','SOY','GLUTEN','SEAFOOD','TREE_NUTS']
const DIETARY = ['VEGETARIAN','VEGAN','GLUTEN_FREE','DAIRY_FREE','KETO','PALEO']
const GOALS = [
  { value:'WEIGHT_LOSS', emoji:'⚖️', label:'Weight Loss' },
  { value:'WEIGHT_GAIN', emoji:'📈', label:'Weight Gain' },
  { value:'MUSCLE_BUILDING', emoji:'💪', label:'Muscle Building' },
  { value:'MAINTENANCE', emoji:'🎯', label:'Maintenance' },
  { value:'SPORTS', emoji:'🏃', label:'Sports Performance' },
]
const ACTIVITY = [
  { value:'SEDENTARY', emoji:'🛋️', label:'Sedentary', desc:'Little or no exercise' },
  { value:'LIGHT', emoji:'🚶', label:'Light', desc:'1-3 days/week' },
  { value:'MODERATE', emoji:'🚴', label:'Moderate', desc:'3-5 days/week' },
  { value:'ACTIVE', emoji:'🏋️', label:'Active', desc:'6-7 days/week' },
  { value:'VERY_ACTIVE', emoji:'🔥', label:'Very Active', desc:'Twice daily' },
]

const STEPS = ['Basic Info','Goals & Activity','Health Conditions','Diet & Allergies']

function MultiSelect({ options, selected, onToggle, getLabel, getEmoji, getDesc }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => {
        const val = typeof opt === 'string' ? opt : opt.value
        const label = getLabel ? getLabel(opt) : opt
        const emoji = getEmoji ? getEmoji(opt) : null
        const desc = getDesc ? getDesc(opt) : null
        const isSelected = selected.includes(val)
        return (
          <button key={val} type="button" onClick={() => onToggle(val)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
              isSelected ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-primary-300 bg-white'
            }`}>
            {emoji && <span>{emoji}</span>}
            <span>{label}</span>
            {isSelected && <Check className="h-3.5 w-3.5" />}
          </button>
        )
      })}
    </div>
  )
}

export default function ProfileSetupPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    age: '', gender: 'MALE', height: '', weight: '',
    activityLevel: 'MODERATE', goal: 'MAINTENANCE',
    healthConditions: [], allergies: [], dietaryPreferences: []
  })

  useEffect(() => {
    userAPI.getProfile().then(res => {
      if (res.data?.success && res.data.data) {
        const p = res.data.data
        setForm({
          age: p.age || '', gender: p.gender || 'MALE',
          height: p.height || '', weight: p.weight || '',
          activityLevel: p.activityLevel || 'MODERATE', goal: p.goal || 'MAINTENANCE',
          healthConditions: p.healthConditions ? p.healthConditions.split(',').filter(Boolean) : [],
          allergies: p.allergies ? p.allergies.split(',').filter(Boolean) : [],
          dietaryPreferences: p.dietaryPreferences ? p.dietaryPreferences.split(',').filter(Boolean) : [],
        })
      }
    }).catch(() => {})
  }, [])

  const toggle = (key, val) => setForm(prev => ({
    ...prev,
    [key]: prev[key].includes(val) ? prev[key].filter(v => v !== val) : [...prev[key], val]
  }))

  const handleSave = async () => {
    setLoading(true)
    try {
      await userAPI.saveProfile({
        ...form,
        age: parseInt(form.age) || null,
        height: parseFloat(form.height) || null,
        weight: parseFloat(form.weight) || null,
        healthConditions: form.healthConditions.join(','),
        allergies: form.allergies.join(','),
        dietaryPreferences: form.dietaryPreferences.join(','),
      })
      toast.success('Health profile saved! 🎉 Personalizing your experience...')
      navigate('/dashboard')
    } catch { toast.error('Failed to save profile') }
    finally { setLoading(false) }
  }

  const inputClass = "input"
  const isLastStep = step === STEPS.length - 1

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-emerald-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🥗</div>
          <h1 className="text-3xl font-black text-gray-900">Your Health Profile</h1>
          <p className="text-gray-500 mt-2">Help us personalize your nutrition recommendations</p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-between mb-8 px-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  i < step ? 'bg-primary-600 text-white' :
                  i === step ? 'bg-primary-600 text-white ring-4 ring-primary-100' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span className={`text-[10px] font-medium mt-1 hidden sm:block ${i === step ? 'text-primary-600' : 'text-gray-400'}`}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 w-12 sm:w-20 mx-1 transition-colors ${i < step ? 'bg-primary-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="card shadow-card-hover animate-fade-in">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Age (years)</label>
                  <input type="number" className={inputClass} placeholder="28" min="1" max="120"
                    value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <div className="flex gap-2">
                    {['MALE','FEMALE','OTHER'].map(g => (
                      <button key={g} type="button" onClick={() => setForm({ ...form, gender: g })}
                        className={`flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${form.gender === g ? 'border-primary-600 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                        {g === 'MALE' ? '♂️' : g === 'FEMALE' ? '♀️' : '⚧️'} {g.charAt(0) + g.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Height (cm)</label>
                  <input type="number" className={inputClass} placeholder="175"
                    value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input type="number" className={inputClass} placeholder="70"
                    value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} />
                </div>
              </div>

              {/* BMI Preview */}
              {form.height && form.weight && (
                <div className="mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                  {(() => {
                    const bmi = (form.weight / ((form.height / 100) ** 2)).toFixed(1)
                    const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese'
                    const color = bmi < 18.5 ? 'text-blue-600' : bmi < 25 ? 'text-green-600' : bmi < 30 ? 'text-amber-600' : 'text-red-600'
                    return (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Your BMI</span>
                        <span className={`font-bold ${color}`}>{bmi} — {category}</span>
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Step 1: Goals & Activity */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Goals & Activity Level</h2>
              <div className="mb-6">
                <label className="label mb-3">Your Primary Goal</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GOALS.map(g => (
                    <button key={g.value} type="button" onClick={() => setForm({ ...form, goal: g.value })}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${form.goal === g.value ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-primary-300'}`}>
                      <span className="text-2xl">{g.emoji}</span>
                      <div>
                        <p className={`font-semibold text-sm ${form.goal === g.value ? 'text-primary-700' : 'text-gray-700'}`}>{g.label}</p>
                      </div>
                      {form.goal === g.value && <Check className="h-4 w-4 text-primary-600 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label mb-3">Activity Level</label>
                <div className="space-y-2">
                  {ACTIVITY.map(a => (
                    <button key={a.value} type="button" onClick={() => setForm({ ...form, activityLevel: a.value })}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${form.activityLevel === a.value ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-primary-300'}`}>
                      <span className="text-xl">{a.emoji}</span>
                      <div className="flex-1">
                        <p className={`font-semibold text-sm ${form.activityLevel === a.value ? 'text-primary-700' : 'text-gray-700'}`}>{a.label}</p>
                        <p className="text-xs text-gray-400">{a.desc}</p>
                      </div>
                      {form.activityLevel === a.value && <Check className="h-4 w-4 text-primary-600" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Health Conditions */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Health Conditions</h2>
              <p className="text-gray-500 text-sm mb-6">Select all that apply — we'll filter recipes to suit your needs</p>
              <MultiSelect
                options={CONDITIONS}
                selected={form.healthConditions}
                onToggle={v => toggle('healthConditions', v)}
                getLabel={o => o.replace(/_/g, ' ')}
              />
              {form.healthConditions.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-100">
                  <p className="text-sm text-green-700 font-medium">
                    ✅ We'll show you recipes specifically safe and beneficial for: {form.healthConditions.join(', ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Diet & Allergies */}
          {step === 3 && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Food Allergies</h2>
                <p className="text-gray-500 text-sm mb-4">We'll exclude recipes containing these ingredients</p>
                <MultiSelect
                  options={ALLERGIES}
                  selected={form.allergies}
                  onToggle={v => toggle('allergies', v)}
                  getLabel={o => o.replace(/_/g, ' ')}
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Dietary Preferences</h2>
                <p className="text-gray-500 text-sm mb-4">Select your eating style</p>
                <MultiSelect
                  options={DIETARY}
                  selected={form.dietaryPreferences}
                  onToggle={v => toggle('dietaryPreferences', v)}
                  getLabel={o => o.replace(/_/g, ' ')}
                />
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <div>
              {step > 0 ? (
                <button onClick={() => setStep(s => s - 1)} className="btn-secondary">
                  <ChevronLeft className="h-4 w-4" /> Back
                </button>
              ) : (
                <button onClick={() => navigate('/dashboard')} className="btn-ghost text-sm text-gray-400">
                  Skip for now
                </button>
              )}
            </div>
            {isLastStep ? (
              <button onClick={handleSave} disabled={loading} className="btn-primary px-8">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                ) : (
                  <>Save & Continue <Check className="h-4 w-4" /></>
                )}
              </button>
            ) : (
              <button onClick={() => setStep(s => s + 1)} className="btn-primary">
                Next <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          You can update your profile anytime from the dashboard
        </p>
      </div>
    </div>
  )
}
