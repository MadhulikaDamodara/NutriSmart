import React, { useState, useRef, useEffect } from 'react'
import { aiAPI } from '../services/api'
import { Send, Trash2, Leaf, User, Loader2, Sparkles } from 'lucide-react'

const SUGGESTIONS = [
  { text: 'What should I eat for diabetes?', emoji: '🩺' },
  { text: 'How many calories do I need daily?', emoji: '🔥' },
  { text: 'Best high protein vegetarian foods?', emoji: '💪' },
  { text: 'Foods to avoid with hypertension?', emoji: '❤️' },
  { text: 'What is a good pre-workout meal?', emoji: '🏋️' },
  { text: 'How to reduce belly fat with diet?', emoji: '⚖️' },
  { text: 'Best foods for iron deficiency?', emoji: '🔴' },
  { text: 'What foods boost immunity?', emoji: '🛡️' },
]

function Message({ msg }) {
  const isBot = msg.role === 'bot'
  return (
    <div className={`flex gap-3 ${isBot ? '' : 'flex-row-reverse'}`}>
      <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${
        isBot ? 'bg-gradient-to-br from-primary-500 to-emerald-600 text-white' : 'bg-gray-800 text-white'
      }`}>
        {isBot ? <Leaf className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </div>
      <div className={`max-w-[78%] ${isBot ? '' : 'items-end'} flex flex-col gap-1`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isBot
            ? 'bg-white text-gray-800 shadow-card rounded-tl-none border border-gray-100'
            : 'bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-tr-none'
        }`}>
          {msg.text}
        </div>
        {msg.timestamp && (
          <span className="text-[10px] text-gray-400 px-1">
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </div>
  )
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([{
    id: '0', role: 'bot', timestamp: Date.now(),
    text: '👋 Hi! I\'m NutriBot, your personal AI nutrition assistant!\n\nI\'m powered by Google Gemini AI and can help you with:\n• 🥗 Personalized diet advice\n• 📊 Nutritional information\n• 🍳 Recipe suggestions\n• 📅 Meal planning tips\n• 🩺 Health condition-specific guidance\n\nWhat would you like to know today?'
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(() => Math.random().toString(36).slice(2))
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    const userMsg = { id: Date.now().toString(), role: 'user', text: msg, timestamp: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    try {
      const res = await aiAPI.chat(msg, sessionId)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), role: 'bot',
        text: res.data.data, timestamp: Date.now()
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(), role: 'bot', timestamp: Date.now(),
        text: "I'm having trouble connecting right now. Please check your Gemini API key and try again."
      }])
    } finally { setLoading(false); inputRef.current?.focus() }
  }

  const clearChat = () => {
    setMessages([{
      id: '0', role: 'bot', timestamp: Date.now(),
      text: '👋 Chat cleared! How can I help you today?'
    }])
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Leaf className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
              NutriBot
              <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                AI Online
              </span>
            </h1>
            <p className="text-sm text-gray-500">Powered by Google Gemini • Your personal dietitian</p>
          </div>
        </div>
        <button onClick={clearChat}
          className="btn-ghost text-gray-500 text-sm">
          <Trash2 className="h-4 w-4" /> Clear
        </button>
      </div>

      {/* Chat Window */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-card overflow-hidden mb-4">
        {/* Messages */}
        <div className="h-[500px] overflow-y-auto p-6 space-y-5 bg-gray-50/50">
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                <Leaf className="h-4 w-4 text-white" />
              </div>
              <div className="bg-white border border-gray-100 shadow-card rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin text-primary-500" />
                <span className="text-sm text-gray-500">NutriBot is thinking...</span>
                <div className="flex gap-1">
                  {[0,1,2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-100 p-4 bg-white">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask anything about nutrition, health, or recipes..."
              className="input flex-1"
              disabled={loading}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="btn-primary px-4 aspect-square justify-center disabled:opacity-50">
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-primary-500" />
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Try asking</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SUGGESTIONS.map(s => (
              <button key={s.text} onClick={() => sendMessage(s.text)}
                className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-200 hover:border-primary-400 hover:bg-primary-50 rounded-xl text-left transition-all group">
                <span className="text-lg flex-shrink-0">{s.emoji}</span>
                <span className="text-xs text-gray-600 group-hover:text-primary-700 font-medium leading-tight">{s.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
