package com.nutrismart.service;
import com.nutrismart.entity.Recipe;
import com.nutrismart.entity.UserProfile;
import com.nutrismart.repository.RecipeRepository;
import com.nutrismart.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service @RequiredArgsConstructor @Slf4j
public class RecipeService {
    private final RecipeRepository recipeRepository;
    private final SpoonacularService spoonacularService;
    private final UserProfileRepository userProfileRepository;

    public Page<Recipe> searchRecipes(String query, String cuisine, String category,
                                       String difficulty, Integer maxTime,
                                       Boolean isVegetarian, Boolean isVegan, Boolean isGlutenFree,
                                       int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("healthScore").descending());
        Page<Recipe> local = recipeRepository.searchRecipes(query, cuisine, category, difficulty,
                maxTime, isVegetarian, isVegan, isGlutenFree, pageable);
        if (local.getContent().size() < 5 && query != null) {
            log.info("Fetching from Spoonacular for query: {}", query);
            String diet = isVegan != null && isVegan ? "vegan" : isVegetarian != null && isVegetarian ? "vegetarian" : null;
            spoonacularService.searchAndSaveRecipes(query, cuisine, diet, maxTime, 20);
            local = recipeRepository.searchRecipes(query, cuisine, category, difficulty,
                    maxTime, isVegetarian, isVegan, isGlutenFree, pageable);
        }
        return local;
    }

    public Optional<Recipe> getRecipeById(Long id) { return recipeRepository.findById(id); }

    public List<Recipe> getPersonalizedRecipes(Long userId) {
        Optional<UserProfile> profileOpt = userProfileRepository.findByUserId(userId);
        if (profileOpt.isEmpty()) return recipeRepository.findTop10ByOrderByHealthScoreDesc();
        UserProfile profile = profileOpt.get();
        String conditions = profile.getHealthConditions();
        if (conditions != null && !conditions.isEmpty()) {
            String primary = conditions.split(",")[0].trim();
            Page<Recipe> result = recipeRepository.findBySuitableForCondition(primary, PageRequest.of(0,10));
            if (!result.isEmpty()) return result.getContent();
        }
        return recipeRepository.findTop10ByOrderByHealthScoreDesc();
    }

    public Page<Recipe> getRecipesForCondition(String condition, int page, int size) {
        return recipeRepository.findBySuitableForCondition(condition.toUpperCase(), PageRequest.of(page, size));
    }

    public List<Recipe> getTrendingRecipes() { return recipeRepository.findTop10ByOrderByAverageRatingDesc(); }
    public List<Recipe> getHealthiestRecipes() { return recipeRepository.findTop10ByOrderByHealthScoreDesc(); }
    public List<Recipe> getSeasonalRecipes(String season) { return recipeRepository.findBySeasonalTag(season.toUpperCase()); }

    public List<Recipe> searchByIngredients(List<String> ingredients) {
        String query = String.join(",+", ingredients);
        return spoonacularService.searchAndSaveRecipes(query, null, null, null, 10);
    }
}
