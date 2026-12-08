import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

API.interceptors.request.use(config => {
  const token = localStorage.getItem('ns_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ns_token')
      localStorage.removeItem('ns_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
}

export const recipeAPI = {
  search: (params) => API.get('/recipes/search', { params }),
  getById: (id) => API.get(`/recipes/${id}`),
  trending: () => API.get('/recipes/trending'),
  healthiest: () => API.get('/recipes/healthiest'),
  seasonal: (season) => API.get('/recipes/seasonal', { params: { season } }),
  personalized: () => API.get('/recipes/personalized'),
  forCondition: (condition, page=0) => API.get(`/recipes/for-condition/${condition}`, { params: { page } }),
  byIngredients: (ingredients) => API.post('/recipes/by-ingredients', ingredients),
}

export const userAPI = {
  getMe: () => API.get('/users/me'),
  getProfile: () => API.get('/users/profile'),
  saveProfile: (data) => API.post('/users/profile', data),
}

export const savedAPI = {
  getAll: () => API.get('/saved-recipes'),
  save: (id) => API.post(`/saved-recipes/${id}`),
  remove: (id) => API.delete(`/saved-recipes/${id}`),
  check: (id) => API.get(`/saved-recipes/check/${id}`),
}

export const logAPI = {
  logMeal: (data) => API.post('/nutrition-log/meal', data),
  logWater: (ml) => API.post('/nutrition-log/water', { waterMl: ml }),
  getDaily: (date) => API.get('/nutrition-log/daily', { params: date ? { date } : {} }),
  getWeekly: () => API.get('/nutrition-log/weekly'),
}

export const mealPlanAPI = {
  save: (data) => API.post('/meal-plans', data),
  getActive: () => API.get('/meal-plans/active'),
  getAll: () => API.get('/meal-plans'),
  generateGrocery: (planId, budget) => API.post(`/meal-plans/${planId}/grocery-list`, { budget }),
}

export const aiAPI = {
  chat: (message, sessionId) => API.post('/ai/chat', { message, sessionId }),
  generateMealPlan: (data) => API.post('/ai/meal-plan', data),
  getSubstitute: (ingredient, reason) => API.post('/ai/substitute', { ingredient, reason }),
  leftoverRecipes: (ingredients) => API.post('/ai/leftover-recipes', ingredients),
}

export const reviewAPI = {
  add: (recipeId, data) => API.post(`/reviews/recipe/${recipeId}`, data),
  getAll: (recipeId) => API.get(`/reviews/recipe/${recipeId}`),
}

export const adminAPI = {
  scrape: (maxPerQuery=10) => API.post(`/admin/scrape?maxPerQuery=${maxPerQuery}`),
  seedSpoonacular: () => API.post('/admin/seed-spoonacular'),
}

export default API
