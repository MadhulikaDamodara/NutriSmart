package com.nutrismart.controller;
import com.nutrismart.dto.ApiResponse;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import com.nutrismart.service.*;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

// ===================== USER CONTROLLER =====================
@RestController @RequestMapping("/api/users") @RequiredArgsConstructor
class UserController {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String,Object>>> getMe(@AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        Map<String,Object> res = new HashMap<>();
        res.put("id", user.getId()); res.put("name", user.getName());
        res.put("email", user.getEmail()); res.put("phone", user.getPhone());
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @PostMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> saveProfile(@AuthenticationPrincipal UserDetails ud, @RequestBody ProfileRequest req) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        UserProfile profile = userProfileRepository.findByUserId(user.getId()).orElse(UserProfile.builder().user(user).build());
        profile.setAge(req.getAge()); profile.setGender(req.getGender());
        profile.setHeight(req.getHeight()); profile.setWeight(req.getWeight());
        profile.setActivityLevel(req.getActivityLevel()); profile.setGoal(req.getGoal());
        profile.setHealthConditions(req.getHealthConditions()); profile.setAllergies(req.getAllergies());
        profile.setDietaryPreferences(req.getDietaryPreferences());
        // Harris-Benedict calorie calculation
        if (req.getAge() != null && req.getHeight() != null && req.getWeight() != null && req.getGender() != null) {
            int bmr = "MALE".equalsIgnoreCase(req.getGender())
                ? (int)(88.362 + (13.397 * req.getWeight()) + (4.799 * req.getHeight()) - (5.677 * req.getAge()))
                : (int)(447.593 + (9.247 * req.getWeight()) + (3.098 * req.getHeight()) - (4.330 * req.getAge()));
            double actMult = switch(req.getActivityLevel() != null ? req.getActivityLevel() : "MODERATE") {
                case "SEDENTARY" -> 1.2; case "LIGHT" -> 1.375;
                case "ACTIVE" -> 1.725; case "VERY_ACTIVE" -> 1.9; default -> 1.55;
            };
            int tdee = (int)(bmr * actMult);
            int target = switch(req.getGoal() != null ? req.getGoal() : "MAINTENANCE") {
                case "WEIGHT_LOSS" -> tdee - 500; case "WEIGHT_GAIN" -> tdee + 500;
                case "MUSCLE_BUILDING" -> tdee + 300; default -> tdee;
            };
            profile.setDailyCalorieTarget(Math.max(1200, target));
            profile.setDailyProteinTarget((int)(req.getWeight() * 1.6));
            profile.setDailyWaterTarget((int)(req.getWeight() * 35));
        }
        return ResponseEntity.ok(ApiResponse.success("Profile saved!", userProfileRepository.save(profile)));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> getProfile(@AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        return userProfileRepository.findByUserId(user.getId())
                .map(p -> ResponseEntity.ok(ApiResponse.success(p)))
                .orElse(ResponseEntity.ok(ApiResponse.error("Profile not set up yet")));
    }

    @Data static class ProfileRequest {
        private Integer age; private String gender; private Double height; private Double weight;
        private String activityLevel; private String goal; private String healthConditions;
        private String allergies; private String dietaryPreferences;
    }
}

// ===================== SAVED RECIPES CONTROLLER =====================
@RestController @RequestMapping("/api/saved-recipes") @RequiredArgsConstructor
class SavedRecipeController {
    private final SavedRecipeRepository savedRecipeRepository;
    private final RecipeRepository recipeRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Recipe>>> getAll(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        List<Recipe> saved = savedRecipeRepository.findByUserId(userId).stream().map(SavedRecipe::getRecipe).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(saved));
    }

    @PostMapping("/{recipeId}")
    public ResponseEntity<ApiResponse<String>> save(@PathVariable Long recipeId, @AuthenticationPrincipal UserDetails ud) {
        User user = userRepository.findByEmail(ud.getUsername()).orElseThrow();
        if (savedRecipeRepository.existsByUserIdAndRecipeId(user.getId(), recipeId))
            return ResponseEntity.ok(ApiResponse.success("Already saved", "Already in favorites"));
        Recipe recipe = recipeRepository.findById(recipeId).orElseThrow(() -> new RuntimeException("Recipe not found"));
        savedRecipeRepository.save(SavedRecipe.builder().user(user).recipe(recipe).build());
        return ResponseEntity.ok(ApiResponse.success("Recipe saved to favorites!"));
    }

    @DeleteMapping("/{recipeId}") @Transactional
    public ResponseEntity<ApiResponse<String>> unsave(@PathVariable Long recipeId, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        savedRecipeRepository.deleteByUserIdAndRecipeId(userId, recipeId);
        return ResponseEntity.ok(ApiResponse.success("Removed from favorites"));
    }

    @GetMapping("/check/{recipeId}")
    public ResponseEntity<ApiResponse<Boolean>> check(@PathVariable Long recipeId, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(savedRecipeRepository.existsByUserIdAndRecipeId(userId, recipeId)));
    }
}

// ===================== AI CONTROLLER =====================
@RestController @RequestMapping("/api/ai") @RequiredArgsConstructor
class AIController {
    private final GeminiService geminiService;
    private final UserRepository userRepository;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<String>> chat(@RequestBody ChatRequest req, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        String sessionId = req.getSessionId() != null ? req.getSessionId() : UUID.randomUUID().toString();
        return ResponseEntity.ok(ApiResponse.success(geminiService.chat(req.getMessage(), userId, sessionId)));
    }

    @PostMapping("/meal-plan")
    public ResponseEntity<ApiResponse<String>> mealPlan(@RequestBody MealPlanAIRequest req, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(geminiService.generateMealPlan(userId, req.getTargetCalories(), req.getGoal())));
    }

    @PostMapping("/substitute")
    public ResponseEntity<ApiResponse<String>> substitute(@RequestBody SubRequest req, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(geminiService.suggestSubstitute(req.getIngredient(), req.getReason())));
    }

    @PostMapping("/leftover-recipes")
    public ResponseEntity<ApiResponse<String>> leftover(@RequestBody List<String> ingredients, @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(ApiResponse.success(geminiService.generateLeftoverRecipes(ingredients)));
    }

    @Data static class ChatRequest { private String message; private String sessionId; }
    @Data static class MealPlanAIRequest { private Integer targetCalories; private String goal; }
    @Data static class SubRequest { private String ingredient; private String reason; }
}

// ===================== NUTRITION LOG CONTROLLER =====================
@RestController @RequestMapping("/api/nutrition-log") @RequiredArgsConstructor
class NutritionLogController {
    private final NutritionLogService nutritionLogService;
    private final UserRepository userRepository;

    @PostMapping("/meal")
    public ResponseEntity<ApiResponse<NutritionLog>> logMeal(@RequestBody LogMealRequest req, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success("Meal logged!", nutritionLogService.logMeal(userId, req.getRecipeId(), req.getMealType(), req.getServings(), req.getDate())));
    }

    @PostMapping("/water")
    public ResponseEntity<ApiResponse<NutritionLog>> logWater(@RequestBody Map<String,Integer> body, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success("Water logged!", nutritionLogService.logWater(userId, body.get("waterMl"))));
    }

    @GetMapping("/daily")
    public ResponseEntity<ApiResponse<Map<String,Object>>> daily(@RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate date, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(nutritionLogService.getDailySummary(userId, date != null ? date : LocalDate.now())));
    }

    @GetMapping("/weekly")
    public ResponseEntity<ApiResponse<List<Map<String,Object>>>> weekly(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(nutritionLogService.getWeeklyProgress(userId)));
    }

    @Data static class LogMealRequest {
        private Long recipeId; private String mealType; private Double servings;
        @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) private LocalDate date;
    }
}

// ===================== MEAL PLAN CONTROLLER =====================
@RestController @RequestMapping("/api/meal-plans") @RequiredArgsConstructor
class MealPlanController {
    private final MealPlanService mealPlanService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<MealPlan>> save(@RequestBody SavePlanRequest req, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success("Meal plan saved!", mealPlanService.saveMealPlan(userId, req.getPlanName(), req.getPlanDataJson(), req.getTargetCalories())));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<MealPlan>> active(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return mealPlanService.getActivePlan(userId).map(p -> ResponseEntity.ok(ApiResponse.success(p))).orElse(ResponseEntity.ok(ApiResponse.error("No active plan")));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MealPlan>>> all(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(mealPlanService.getAllPlans(userId)));
    }

    @PostMapping("/{planId}/grocery-list")
    public ResponseEntity<ApiResponse<GroceryList>> grocery(@PathVariable Long planId, @RequestBody Map<String,Double> body, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success("Grocery list generated!", mealPlanService.generateGroceryList(userId, planId, body.getOrDefault("budget", 0.0))));
    }

    @Data static class SavePlanRequest { private String planName; private String planDataJson; private Integer targetCalories; }
}

// ===================== REVIEW CONTROLLER =====================
@RestController @RequestMapping("/api/reviews") @RequiredArgsConstructor
class RecipeReviewController {
    private final RecipeReviewService reviewService;
    private final UserRepository userRepository;

    @PostMapping("/recipe/{recipeId}")
    public ResponseEntity<ApiResponse<RecipeReview>> add(@PathVariable Long recipeId, @RequestBody ReviewRequest req, @AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success("Review added!", reviewService.addReview(userId, recipeId, req.getRating(), req.getReviewText())));
    }

    @GetMapping("/recipe/{recipeId}")
    public ResponseEntity<ApiResponse<List<RecipeReview>>> get(@PathVariable Long recipeId) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getReviewsForRecipe(recipeId)));
    }

    @Data static class ReviewRequest { private Integer rating; private String reviewText; }
}

// ===================== SCRAPER CONTROLLER =====================
@RestController @RequestMapping("/api/admin") @RequiredArgsConstructor
class ScraperController {
    private final MultiSourceScraperService scraperService;
    private final SpoonacularService spoonacularService;

    @PostMapping("/scrape")
    public ResponseEntity<ApiResponse<String>> scrape(@RequestParam(defaultValue="10") int maxPerQuery) {
        new Thread(() -> scraperService.scrapeAll(maxPerQuery)).start();
        return ResponseEntity.ok(ApiResponse.success("🕷️ Multi-source scraping started with Gemini AI enrichment! Watch backend logs for progress."));
    }

    @PostMapping("/seed-spoonacular")
    public ResponseEntity<ApiResponse<String>> seedSpoonacular() {
        String[] queries = {"healthy chicken","vegetarian","diabetic friendly","heart healthy","high protein","low calorie","vegan","gluten free","indian curry","mediterranean","breakfast","salad","soup","pasta","rice","fish","smoothie"};
        new Thread(() -> {
            for (String q : queries) {
                try {
                    spoonacularService.searchAndSaveRecipes(q, null, null, null, 20);
                    Thread.sleep(500);
                } catch (Exception e) {}
            }
        }).start();
        return ResponseEntity.ok(ApiResponse.success("🌱 Spoonacular seeding started! " + queries.length + " queries × 20 recipes = up to " + (queries.length * 20) + " recipes."));
    }
}
