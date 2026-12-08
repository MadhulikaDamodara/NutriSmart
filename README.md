# 🥗 NutriSmart — AI-Powered Nutrition Platform

## 🚀 QUICK START (Every time you work on this project)

### Option A — One click (Recommended)
Double-click `start.bat` on your Desktop
→ Both backend and web app start automatically
→ Browser opens at http://localhost:3000

### Option B — Manual
Open 2 terminals:

**Terminal 1 - Backend:**
```
cd nutrismart-backend
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot
mvn spring-boot:run
```

**Terminal 2 - Web:**
```
cd nutrismart-web
npm run dev
```

---

## ⚙️ FIRST TIME SETUP

### Step 1 — Configure API Keys
Open: `nutrismart-backend/src/main/resources/application.properties`

Fill in:
```
spring.datasource.password=YOUR_MYSQL_PASSWORD
spoonacular.api.key=YOUR_SPOONACULAR_KEY
gemini.api.key=YOUR_GEMINI_KEY
```

**Get free API keys:**
- Spoonacular: https://spoonacular.com/food-api (150 calls/day free)
- Gemini: https://aistudio.google.com/app/apikey (free)

### Step 2 — Create Database
Open MySQL Workbench and run:
```sql
CREATE DATABASE nutrismart_db;
```

### Step 3 — Install web dependencies (first time only)
```
cd nutrismart-web
npm install
```

### Step 4 — Run backend, then seed recipes
After backend starts, run in Postman:
```
POST http://localhost:8080/api/admin/seed-spoonacular
```
(Seeds ~340 recipes from Spoonacular)

Then run multi-source scraper (needs Gemini):
```
POST http://localhost:8080/api/admin/scrape?maxPerQuery=10
```
(Scrapes AllRecipes + BBC + enriches with AI = 500+ recipes)

---

## 📋 ALL API ENDPOINTS

### Auth
```
POST /api/auth/register   → Register
POST /api/auth/login      → Login (returns JWT token)
```

### Recipes
```
GET  /api/recipes/search          → Search with filters
GET  /api/recipes/{id}            → Full recipe details
GET  /api/recipes/trending        → Top rated
GET  /api/recipes/healthiest      → High health score
GET  /api/recipes/personalized    → Based on health profile (🔒)
GET  /api/recipes/for-condition/{DIABETES|HYPERTENSION|...}
POST /api/recipes/by-ingredients  → Find by ingredients list
```

### User
```
GET  /api/users/me        → Current user info (🔒)
POST /api/users/profile   → Save health profile (🔒)
GET  /api/users/profile   → Get health profile (🔒)
```

### Saved Recipes
```
GET    /api/saved-recipes        → All favorites (🔒)
POST   /api/saved-recipes/{id}   → Save recipe (🔒)
DELETE /api/saved-recipes/{id}   → Unsave (🔒)
GET    /api/saved-recipes/check/{id} → Is saved? (🔒)
```

### Nutrition Log
```
POST /api/nutrition-log/meal     → Log meal (🔒)
POST /api/nutrition-log/water    → Log water (🔒)
GET  /api/nutrition-log/daily    → Today summary (🔒)
GET  /api/nutrition-log/weekly   → 7-day progress (🔒)
```

### Meal Plans
```
POST /api/meal-plans                      → Save plan (🔒)
GET  /api/meal-plans/active               → Active plan (🔒)
GET  /api/meal-plans                      → All plans (🔒)
POST /api/meal-plans/{id}/grocery-list    → Generate grocery (🔒)
```

### AI Features
```
POST /api/ai/chat              → NutriBot chat (🔒)
POST /api/ai/meal-plan         → Generate AI meal plan (🔒)
POST /api/ai/substitute        → Ingredient substitutions (🔒)
POST /api/ai/leftover-recipes  → Recipes from leftovers (🔒)
```

### Reviews
```
POST /api/reviews/recipe/{id}  → Add review (🔒)
GET  /api/reviews/recipe/{id}  → Get reviews
```

### Admin (Seeding)
```
POST /api/admin/seed-spoonacular   → Seed from Spoonacular API
POST /api/admin/scrape?maxPerQuery=10 → Multi-source web scraping + AI
```

🔒 = Requires: `Authorization: Bearer YOUR_JWT_TOKEN`

---

## 🌐 WEB APP PAGES

| URL | Page |
|-----|------|
| / | Home — search, health conditions, trending recipes |
| /login | Sign in |
| /register | Create account |
| /recipes | Search & filter all recipes |
| /recipes/:id | Full recipe — nutrition, ingredients, reviews |
| /dashboard | Health overview with charts |
| /profile-setup | 4-step health profile wizard |
| /chatbot | NutriBot AI assistant |
| /meal-planner | AI weekly meal plan generator |
| /tracker | Nutrition + water tracker |
| /saved | Saved recipes collection |
| /grocery | Smart grocery list from meal plan |

---

## 🔑 USING API TOKEN IN POSTMAN

After login, copy the token from the response.
In Postman, for protected endpoints:
- Click **Authorization** tab
- Select **Bearer Token**
- Paste your token

---

## ❓ COMMON ISSUES

| Problem | Fix |
|---------|-----|
| Backend won't start | Check JAVA_HOME points to JDK 17 path |
| MySQL error | Open MySQL Workbench, verify connection works |
| Empty recipes | Run seed-spoonacular endpoint in Postman |
| Chatbot says "unavailable" | Get new Gemini key at aistudio.google.com |
| Web shows blank | Delete node_modules, run npm install again |
| Port busy | Backend: add `server.port=8081` to application.properties |

---

## 📊 DATABASE TABLES

Auto-created by Spring Boot on first run:
`users` `user_profiles` `family_profiles` `recipes`
`recipe_ingredients` `nutrition_data` `saved_recipes`
`recipe_reviews` `nutrition_logs` `meal_plans`
`grocery_lists` `chat_history`
