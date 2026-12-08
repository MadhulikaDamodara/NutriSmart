package com.nutrismart.service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrismart.entity.*;
import com.nutrismart.repository.RecipeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.ArrayList;
import java.util.List;

@Service @RequiredArgsConstructor @Slf4j
public class SpoonacularService {
    @Value("${spoonacular.api.key}") private String apiKey;
    @Value("${spoonacular.base.url}") private String baseUrl;
    private final RecipeRepository recipeRepository;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    public List<Recipe> searchAndSaveRecipes(String query, String cuisine, String diet, Integer maxReadyTime, int number) {
        try {
            WebClient client = webClientBuilder.baseUrl(baseUrl).build();
            String response = client.get()
                    .uri(uriBuilder -> {
                        uriBuilder.path("/recipes/complexSearch")
                                .queryParam("apiKey", apiKey)
                                .queryParam("query", query)
                                .queryParam("addRecipeInformation", true)
                                .queryParam("addRecipeNutrition", true)
                                .queryParam("number", number);
                        if (cuisine != null) uriBuilder.queryParam("cuisine", cuisine);
                        if (diet != null) uriBuilder.queryParam("diet", diet);
                        if (maxReadyTime != null) uriBuilder.queryParam("maxReadyTime", maxReadyTime);
                        return uriBuilder.build();
                    })
                    .retrieve().bodyToMono(String.class).block();
            return parseAndSaveRecipes(response);
        } catch (Exception e) {
            log.error("Error fetching from Spoonacular: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    public Recipe getRecipeBySpoonacularId(String spoonacularId) {
        return recipeRepository.findBySourceApiId(spoonacularId)
                .orElseGet(() -> fetchAndSaveRecipeById(spoonacularId));
    }

    private Recipe fetchAndSaveRecipeById(String spoonacularId) {
        try {
            WebClient client = webClientBuilder.baseUrl(baseUrl).build();
            String response = client.get()
                    .uri("/recipes/{id}/information?apiKey={key}&includeNutrition=true", spoonacularId, apiKey)
                    .retrieve().bodyToMono(String.class).block();
            JsonNode root = objectMapper.readTree(response);
            return saveRecipeFromJson(root);
        } catch (Exception e) {
            log.error("Error fetching recipe {}: {}", spoonacularId, e.getMessage());
            return null;
        }
    }

    private List<Recipe> parseAndSaveRecipes(String jsonResponse) throws Exception {
        List<Recipe> recipes = new ArrayList<>();
        JsonNode root = objectMapper.readTree(jsonResponse);
        JsonNode results = root.get("results");
        if (results != null && results.isArray()) {
            for (JsonNode node : results) {
                try {
                    Recipe recipe = saveRecipeFromJson(node);
                    if (recipe != null) recipes.add(recipe);
                } catch (Exception e) {
                    log.warn("Failed to parse recipe: {}", e.getMessage());
                }
            }
        }
        return recipes;
    }

    private Recipe saveRecipeFromJson(JsonNode node) {
        String apiId = node.path("id").asText();
        return recipeRepository.findBySourceApiId(apiId).orElseGet(() -> {
            Recipe recipe = Recipe.builder()
                    .sourceApiId(apiId)
                    .title(node.path("title").asText(""))
                    .summary(stripHtml(node.path("summary").asText("")))
                    .imageUrl(node.path("image").asText(""))
                    .sourceUrl(node.path("sourceUrl").asText(""))
                    .cookingTime(node.path("readyInMinutes").asInt(30))
                    .servings(node.path("servings").asInt(4))
                    .instructions(stripHtml(node.path("instructions").asText("")))
                    .isVegetarian(node.path("vegetarian").asBoolean(false))
                    .isVegan(node.path("vegan").asBoolean(false))
                    .isGlutenFree(node.path("glutenFree").asBoolean(false))
                    .isDairyFree(node.path("dairyFree").asBoolean(false))
                    .healthScore(node.path("healthScore").asDouble(0))
                    .reviewCount(0).averageRating(0.0)
                    .build();

            JsonNode cuisines = node.path("cuisines");
            if (cuisines.isArray() && cuisines.size() > 0) recipe.setCuisine(cuisines.get(0).asText());

            JsonNode dishTypes = node.path("dishTypes");
            if (dishTypes.isArray() && dishTypes.size() > 0)
                recipe.setCategory(mapDishType(dishTypes.get(0).asText().toUpperCase()));

            recipe.setDifficulty(getDifficulty(recipe.getCookingTime()));

            JsonNode nutrition = node.path("nutrition");
            if (!nutrition.isMissingNode()) {
                NutritionData nd = parseNutrition(nutrition);
                nd.setRecipe(recipe);
                recipe.setNutritionData(nd);
            }

            JsonNode ingredients = node.path("extendedIngredients");
            if (ingredients.isArray()) {
                List<RecipeIngredient> list = new ArrayList<>();
                for (JsonNode ing : ingredients) {
                    RecipeIngredient i = RecipeIngredient.builder()
                            .recipe(recipe).name(ing.path("name").asText())
                            .amount(ing.path("amount").asDouble())
                            .unit(ing.path("unit").asText())
                            .originalString(ing.path("original").asText())
                            .imageUrl("https://spoonacular.com/cdn/ingredients_100x100/"+ing.path("image").asText())
                            .build();
                    list.add(i);
                }
                recipe.setIngredients(list);
            }

            return recipeRepository.save(recipe);
        });
    }

    private NutritionData parseNutrition(JsonNode nutrition) {
        NutritionData nd = new NutritionData();
        JsonNode nutrients = nutrition.path("nutrients");
        if (nutrients.isArray()) {
            for (JsonNode n : nutrients) {
                String name = n.path("name").asText();
                double amount = n.path("amount").asDouble(0);
                switch (name) {
                    case "Calories" -> nd.setCalories(amount);
                    case "Protein" -> nd.setProtein(amount);
                    case "Carbohydrates" -> nd.setCarbohydrates(amount);
                    case "Fat" -> nd.setFats(amount);
                    case "Fiber" -> nd.setFiber(amount);
                    case "Sugar" -> nd.setSugar(amount);
                    case "Sodium" -> nd.setSodium(amount);
                    case "Saturated Fat" -> nd.setSaturatedFat(amount);
                    case "Cholesterol" -> nd.setCholesterol(amount);
                    case "Vitamin A" -> nd.setVitaminA(amount);
                    case "Vitamin C" -> nd.setVitaminC(amount);
                    case "Vitamin D" -> nd.setVitaminD(amount);
                    case "Calcium" -> nd.setCalcium(amount);
                    case "Iron" -> nd.setIron(amount);
                    case "Potassium" -> nd.setPotassium(amount);
                }
            }
        }
        return nd;
    }

    private String getDifficulty(Integer t) {
        if (t == null) return "INTERMEDIATE";
        if (t <= 20) return "BEGINNER";
        if (t <= 45) return "INTERMEDIATE";
        return "ADVANCED";
    }

    private String mapDishType(String type) {
        return switch (type) {
            case "BREAKFAST","MORNING MEAL","BRUNCH" -> "BREAKFAST";
            case "LUNCH","MAIN COURSE","MAIN DISH" -> "LUNCH";
            case "DINNER" -> "DINNER";
            case "SNACK","APPETIZER","STARTER" -> "SNACK";
            case "DESSERT","SWEET" -> "DESSERT";
            default -> "LUNCH";
        };
    }

    private String stripHtml(String html) {
        if (html == null) return "";
        return html.replaceAll("<[^>]*>","").trim();
    }
}
