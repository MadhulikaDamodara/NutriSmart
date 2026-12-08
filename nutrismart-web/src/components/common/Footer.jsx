import React from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Heart, Instagram, Twitter, Github } from 'lucide-react'

const footerLinks = {
  Product: [
    { label: 'Recipe Search', to: '/recipes' },
    { label: 'Meal Planner', to: '/meal-planner' },
    { label: 'AI Chatbot', to: '/chatbot' },
    { label: 'Nutrition Tracker', to: '/tracker' },
    { label: 'Grocery List', to: '/grocery' },
  ],
  Health: [
    { label: 'Diabetes Recipes', to: '/recipes?condition=DIABETES' },
    { label: 'Heart Healthy', to: '/recipes?condition=HEART_DISEASE' },
    { label: 'Weight Loss', to: '/recipes?condition=OBESITY' },
    { label: 'High Protein', to: '/recipes?category=HIGH_PROTEIN' },
    { label: 'Vegan Recipes', to: '/recipes?vegan=true' },
  ],
  Account: [
    { label: 'Get Started Free', to: '/register' },
    { label: 'Sign In', to: '/login' },
    { label: 'Health Profile', to: '/profile-setup' },
    { label: 'Saved Recipes', to: '/saved' },
    { label: 'Dashboard', to: '/dashboard' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      {/* Top section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Nutri<span className="text-primary-400">Smart</span></span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs mb-6">
              AI-powered nutrition and recipe platform helping you make healthier food choices every day.
              Personalized for your health goals.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Instagram, href: '#' },
                { icon: Twitter, href: '#' },
                { icon: Github, href: '#' },
              ].map(({ icon: Icon, href }, i) => (
                <a key={i} href={href}
                  className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4 text-sm">{title}</h4>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to}
                      className="text-sm text-gray-400 hover:text-primary-400 transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2024 NutriSmart. All rights reserved.</p>
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            Made with <Heart className="h-3 w-3 text-red-500 fill-red-500" /> for healthier living
          </p>
        </div>
      </div>
    </footer>
  )
}
