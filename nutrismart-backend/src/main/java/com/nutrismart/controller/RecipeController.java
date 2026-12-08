package com.nutrismart.controller;
import com.nutrismart.dto.ApiResponse;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import com.nutrismart.service.RecipeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/recipes") @RequiredArgsConstructor
public class RecipeController {
    private final RecipeService recipeService;
    private final UserRepository userRepository;
    private final NutritionDataRepository nutritionDataRepository;
    private final RecipeIngredientRepository recipeIngredientRepository;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<Recipe>>> search(
            @RequestParam(required=false) String query,
            @RequestParam(required=false) String cuisine,
            @RequestParam(required=false) String category,
            @RequestParam(required=false) String difficulty,
            @RequestParam(required=false) Integer maxTime,
            @RequestParam(required=false) Boolean vegetarian,
            @RequestParam(required=false) Boolean vegan,
            @RequestParam(required=false) Boolean glutenFree,
            @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="12") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                recipeService.searchRecipes(query, cuisine, category, difficulty, maxTime, vegetarian, vegan, glutenFree, page, size)));
    }

    // Detail endpoint — loads nutrition + ingredients for single recipe
    @GetMapping("/{id}")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String,Object>>> getRecipeById(@PathVariable Long id) {
        return recipeService.getRecipeById(id).map(recipe -> {
            Map<String,Object> result = new HashMap<>();
            result.put("id", recipe.getId());
            result.put("title", recipe.getTitle());
            result.put("summary", recipe.getSummary());
            result.put("imageUrl", recipe.getImageUrl());
            result.put("sourceUrl", recipe.getSourceUrl());
            result.put("cookingTime", recipe.getCookingTime());
            result.put("servings", recipe.getServings());
            result.put("instructions", recipe.getInstructions());
            result.put("cuisine", recipe.getCuisine());
            result.put("category", recipe.getCategory());
            result.put("difficulty", recipe.getDifficulty());
            result.put("isVegetarian", recipe.getIsVegetarian());
            result.put("isVegan", recipe.getIsVegan());
            result.put("isGlutenFree", recipe.getIsGlutenFree());
            result.put("isDairyFree", recipe.getIsDairyFree());
            result.put("healthScore", recipe.getHealthScore());
            result.put("averageRating", recipe.getAverageRating());
            result.put("reviewCount", recipe.getReviewCount());
            result.put("suitableFor", recipe.getSuitableFor());
            result.put("dietaryTags", recipe.getDietaryTags());
            result.put("allergenFree", recipe.getAllergenFree());
            result.put("ecoScore", recipe.getEcoScore());
            // Load nutrition separately to avoid lazy issues
            nutritionDataRepository.findByRecipeId(recipe.getId()).ifPresent(nd -> result.put("nutritionData", nd));
            // Load ingredients
            result.put("ingredients", recipeIngredientRepository.findByRecipeId(recipe.getId()));
            return ResponseEntity.ok(ApiResponse.success(result));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/trending")
    public ResponseEntity<ApiResponse<List<Recipe>>> getTrending() {
        return ResponseEntity.ok(ApiResponse.success(recipeService.getTrendingRecipes()));
    }

    @GetMapping("/healthiest")
    public ResponseEntity<ApiResponse<List<Recipe>>> getHealthiest() {
        return ResponseEntity.ok(ApiResponse.success(recipeService.getHealthiestRecipes()));
    }

    @GetMapping("/seasonal")
    public ResponseEntity<ApiResponse<List<Recipe>>> getSeasonal(@RequestParam(defaultValue="SUMMER") String season) {
        return ResponseEntity.ok(ApiResponse.success(recipeService.getSeasonalRecipes(season)));
    }

    @GetMapping("/for-condition/{condition}")
    public ResponseEntity<ApiResponse<Page<Recipe>>> forCondition(
            @PathVariable String condition,
            @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="10") int size) {
        return ResponseEntity.ok(ApiResponse.success(recipeService.getRecipesForCondition(condition, page, size)));
    }

    @GetMapping("/personalized")
    public ResponseEntity<ApiResponse<List<Recipe>>> personalized(@AuthenticationPrincipal UserDetails ud) {
        Long userId = userRepository.findByEmail(ud.getUsername()).orElseThrow().getId();
        return ResponseEntity.ok(ApiResponse.success(recipeService.getPersonalizedRecipes(userId)));
    }

    @PostMapping("/by-ingredients")
    public ResponseEntity<ApiResponse<List<Recipe>>> byIngredients(@RequestBody List<String> ingredients) {
        return ResponseEntity.ok(ApiResponse.success(recipeService.searchByIngredients(ingredients)));
    }
}
