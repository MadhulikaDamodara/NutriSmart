package com.nutrismart.service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrismart.entity.*;
import com.nutrismart.repository.RecipeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.*;

@Service @RequiredArgsConstructor @Slf4j
public class MultiSourceScraperService {
    private final RecipeRepository recipeRepository;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;
    @Value("${gemini.api.key}") private String geminiApiKey;

    public static class ScrapedRecipe {
        public String title, description, imageUrl, sourceUrl, sourceName, instructions, cuisine, category, difficulty;
        public Integer cookingTime, servings;
        public List<String> ingredientStrings = new ArrayList<>();
        public Double calories, protein, carbs, fat, fiber, sugar, sodium, saturatedFat, cholesterol, vitaminC, calcium, iron;
        public Boolean isVegetarian, isVegan, isGlutenFree, isDairyFree;
        public Double rating, healthScore, ecoScore;
        public Integer reviewCount;
        public String suitableFor, notSuitableFor, allergenFree, dietaryTags, seasonalTags;
    }

    public void scrapeAll(int maxPerQuery) {
        log.info("🌐 Starting Multi-Source Scraping with Gemini enrichment...");
        int total = 0;
        total += scrapeAllRecipes(maxPerQuery);
        total += scrapeBBCGoodFood(maxPerQuery);
        log.info("🎉 Complete! Total saved: {}", total);
    }

    private int scrapeAllRecipes(int max) {
        String[] queries = {"healthy chicken","vegetarian dinner","diabetic friendly","heart healthy",
                "high protein","low calorie","vegan meals","gluten free","indian recipes",
                "mediterranean","breakfast healthy","soup"};
        int saved = 0;
        for (String query : queries) {
            try {
                String url = "https://www.allrecipes.com/search?q=" + query.replace(" ","+");
                List<String> urls = extractUrls(url, "a[href*='/recipe/']", "allrecipes.com/recipe/\\d+/", max/queries.length+1);
                for (String recipeUrl : urls) {
                    if (isDuplicate(recipeUrl)) continue;
                    ScrapedRecipe sr = scrapeAllRecipesPage(recipeUrl);
                    if (sr != null) saved += enrichAndSave(sr);
                    Thread.sleep(1500);
                }
                Thread.sleep(2000);
            } catch (Exception e) { log.warn("AllRecipes failed '{}': {}", query, e.getMessage()); }
        }
        return saved;
    }

    private int scrapeBBCGoodFood(int max) {
        String[] queries = {"healthy","vegetarian","vegan","gluten-free","low-calorie","high-protein","chicken","fish"};
        int saved = 0;
        for (String query : queries) {
            try {
                String url = "https://www.bbcgoodfood.com/search?q=" + query;
                List<String> urls = extractUrls(url, "a[href*='/recipes/']", "bbcgoodfood\\.com/recipes/[^/]+", max/queries.length+1);
                for (String recipeUrl : urls) {
                    if (isDuplicate(recipeUrl)) continue;
                    ScrapedRecipe sr = scrapeBBCPage(recipeUrl);
                    if (sr != null) saved += enrichAndSave(sr);
                    Thread.sleep(1500);
                }
                Thread.sleep(2000);
            } catch (Exception e) { log.warn("BBC failed '{}': {}", query, e.getMessage()); }
        }
        return saved;
    }

    private ScrapedRecipe scrapeAllRecipesPage(String url) {
        try {
            Document doc = Jsoup.connect(url).userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)").timeout(15000).get();
            ScrapedRecipe sr = new ScrapedRecipe();
            sr.sourceUrl = url; sr.sourceName = "AllRecipes";
            sr.title = getText(doc,"h1.article-heading");
            if (sr.title.isEmpty()) sr.title = getText(doc,"h1");
            if (sr.title.isEmpty()) return null;
            sr.description = getText(doc,"p.article-subheading");
            sr.imageUrl = doc.select("div.primary-image img").attr("src");
            sr.cookingTime = parseMinutes(getText(doc,".mntl-recipe-details__item--total-time .mntl-recipe-details__value"));
            if (sr.cookingTime == 0) sr.cookingTime = 30;
            sr.servings = parseNumber(getText(doc,".mntl-recipe-details__item--servings .mntl-recipe-details__value"));
            if (sr.servings == 0) sr.servings = 4;
            doc.select("li.mm-recipes-structured-ingredients__list-item").forEach(el -> {
                String t = el.text().trim(); if (!t.isEmpty()) sr.ingredientStrings.add(t);
            });
            StringBuilder inst = new StringBuilder(); int step = 1;
            for (Element el : doc.select("li.comp.mntl-sc-block-group--LI p")) {
                String t = el.text().trim(); if (t.length()>20) inst.append(step++).append(". ").append(t).append("\n\n");
            }
            sr.instructions = inst.toString();
            for (Element row : doc.select("tr.mm-recipes-nutrition-facts-summary__table-row")) {
                Elements cells = row.select("td");
                if (cells.size()>=2) setNutrition(sr, cells.get(1).text().toLowerCase(), parseDouble(cells.get(0).text()));
            }
            return sr;
        } catch (Exception e) { log.warn("AllRecipes page error {}: {}", url, e.getMessage()); return null; }
    }

    private ScrapedRecipe scrapeBBCPage(String url) {
        try {
            Document doc = Jsoup.connect(url).userAgent("Mozilla/5.0").timeout(15000).get();
            ScrapedRecipe sr = new ScrapedRecipe();
            sr.sourceUrl = url; sr.sourceName = "BBC Good Food";
            sr.title = getText(doc,"h1.heading-1");
            if (sr.title.isEmpty()) sr.title = getText(doc,"h1");
            if (sr.title.isEmpty()) return null;
            sr.description = getText(doc,"div.recipe__description p");
            sr.imageUrl = doc.select("img.recipe__image").attr("src");
            sr.cookingTime = parseMinutes(getText(doc,"span.recipe__cook-time")) + parseMinutes(getText(doc,"span.recipe__prep-time"));
            if (sr.cookingTime == 0) sr.cookingTime = 30;
            sr.servings = parseNumber(getText(doc,"span.recipe__servings"));
            if (sr.servings == 0) sr.servings = 4;
            doc.select("li.ingredients-list__item").forEach(el -> { String t=el.text().trim(); if(!t.isEmpty()) sr.ingredientStrings.add(t); });
            StringBuilder inst = new StringBuilder(); int step=1;
            for (Element el : doc.select("li.method__item")) { String t=el.text().trim(); if(!t.isEmpty()) inst.append(step++).append(". ").append(t).append("\n\n"); }
            sr.instructions = inst.toString();
            String pageText = doc.text().toLowerCase();
            sr.isVegetarian = pageText.contains("vegetarian");
            sr.isVegan = pageText.contains("vegan");
            sr.isGlutenFree = pageText.contains("gluten-free") || pageText.contains("gluten free");
            return sr;
        } catch (Exception e) { log.warn("BBC page error {}: {}", url, e.getMessage()); return null; }
    }

    private int enrichAndSave(ScrapedRecipe sr) {
        try {
            if (sr.title != null && recipeRepository.findByTitleContainingIgnoreCase(sr.title, PageRequest.of(0,1)).hasContent()) {
                log.info("⏭️ Duplicate title: {}", sr.title); return 0;
            }
            String geminiResponse = callGemini(buildGeminiPrompt(sr));
            if (geminiResponse != null) applyGeminiData(sr, geminiResponse);
            recipeRepository.save(convertToRecipe(sr));
            log.info("✅ [{}-Gemini] Saved: {}", sr.sourceName, sr.title);
            return 1;
        } catch (Exception e) { log.warn("enrichAndSave failed '{}': {}", sr.title, e.getMessage()); return 0; }
    }

    private String buildGeminiPrompt(ScrapedRecipe sr) {
        StringBuilder p = new StringBuilder();
        p.append("Analyze this recipe and return ONLY valid JSON, no markdown.\n\n");
        p.append("Recipe: ").append(sr.title).append("\n");
        if (sr.calories != null && sr.calories > 0) p.append("Calories: ").append(sr.calories).append("\n");
        else p.append("Calories: UNKNOWN\n");
        if (sr.protein != null && sr.protein > 0) p.append("Protein: ").append(sr.protein).append("g\n");
        else p.append("Protein: UNKNOWN\n");
        if (sr.carbs != null && sr.carbs > 0) p.append("Carbs: ").append(sr.carbs).append("g\n");
        if (sr.fat != null && sr.fat > 0) p.append("Fat: ").append(sr.fat).append("g\n");
        if (sr.sodium != null && sr.sodium > 0) p.append("Sodium: ").append(sr.sodium).append("mg\n");
        if (!sr.ingredientStrings.isEmpty()) { p.append("Ingredients: "); sr.ingredientStrings.forEach(i -> p.append(i).append(", ")); p.append("\n"); }
        p.append("\nReturn ONLY this JSON:\n{");
        p.append("\"estimatedCalories\":number,\"estimatedProtein\":number,\"estimatedCarbs\":number,\"estimatedFat\":number,");
        p.append("\"estimatedFiber\":number,\"estimatedSugar\":number,\"estimatedSodium\":number,");
        p.append("\"estimatedVitaminC\":number,\"estimatedCalcium\":number,\"estimatedIron\":number,");
        p.append("\"isVegetarian\":boolean,\"isVegan\":boolean,\"isGlutenFree\":boolean,\"isDairyFree\":boolean,");
        p.append("\"mealType\":\"BREAKFAST|LUNCH|DINNER|SNACK|DESSERT\",\"cuisine\":\"string\",");
        p.append("\"healthScore\":0-100,\"ecoScore\":0-100,");
        p.append("\"suitableFor\":\"DIABETES,HYPERTENSION,HEART_DISEASE,OBESITY,KIDNEY_DISEASE,PCOS,ANEMIA,THYROID\",");
        p.append("\"notSuitableFor\":\"comma separated\",");
        p.append("\"allergenFree\":\"MILK,EGGS,PEANUTS,SOY,GLUTEN,SEAFOOD (not present)\",");
        p.append("\"dietaryTags\":\"VEGETARIAN,VEGAN,KETO,PALEO,LOW_CARB,HIGH_PROTEIN,HIGH_FIBER\",");
        p.append("\"seasonalTags\":\"SUMMER|WINTER|MONSOON|ALL\"}");
        return p.toString();
    }

    private void applyGeminiData(ScrapedRecipe sr, String response) {
        try {
            response = response.replace("```json","").replace("```","").trim();
            JsonNode json = objectMapper.readTree(response);
            if (sr.calories == null || sr.calories == 0) sr.calories = json.path("estimatedCalories").asDouble(0);
            if (sr.protein == null || sr.protein == 0) sr.protein = json.path("estimatedProtein").asDouble(0);
            if (sr.carbs == null || sr.carbs == 0) sr.carbs = json.path("estimatedCarbs").asDouble(0);
            if (sr.fat == null || sr.fat == 0) sr.fat = json.path("estimatedFat").asDouble(0);
            if (sr.fiber == null || sr.fiber == 0) sr.fiber = json.path("estimatedFiber").asDouble(0);
            if (sr.sugar == null || sr.sugar == 0) sr.sugar = json.path("estimatedSugar").asDouble(0);
            if (sr.sodium == null || sr.sodium == 0) sr.sodium = json.path("estimatedSodium").asDouble(0);
            if (sr.vitaminC == null || sr.vitaminC == 0) sr.vitaminC = json.path("estimatedVitaminC").asDouble(0);
            if (sr.calcium == null || sr.calcium == 0) sr.calcium = json.path("estimatedCalcium").asDouble(0);
            if (sr.iron == null || sr.iron == 0) sr.iron = json.path("estimatedIron").asDouble(0);
            if (sr.isVegetarian == null) sr.isVegetarian = json.path("isVegetarian").asBoolean(false);
            if (sr.isVegan == null) sr.isVegan = json.path("isVegan").asBoolean(false);
            if (sr.isGlutenFree == null) sr.isGlutenFree = json.path("isGlutenFree").asBoolean(false);
            if (sr.isDairyFree == null) sr.isDairyFree = json.path("isDairyFree").asBoolean(false);
            if (sr.cuisine == null || sr.cuisine.isEmpty()) sr.cuisine = json.path("cuisine").asText("");
            if (sr.category == null || sr.category.isEmpty()) sr.category = json.path("mealType").asText("LUNCH");
            sr.healthScore = json.path("healthScore").asDouble(50);
            sr.ecoScore = json.path("ecoScore").asDouble(50);
            sr.suitableFor = json.path("suitableFor").asText("");
            sr.notSuitableFor = json.path("notSuitableFor").asText("");
            sr.allergenFree = json.path("allergenFree").asText("");
            sr.dietaryTags = json.path("dietaryTags").asText("");
            sr.seasonalTags = json.path("seasonalTags").asText("ALL");
            log.info("🤖 Gemini enriched '{}' → suitable: {}", sr.title, sr.suitableFor);
        } catch (Exception e) { log.warn("Gemini parse failed '{}': {}", sr.title, e.getMessage()); }
    }

    private Recipe convertToRecipe(ScrapedRecipe sr) {
        Recipe recipe = new Recipe();
        recipe.setSourceApiId(sr.sourceUrl); recipe.setSourceUrl(sr.sourceUrl);
        recipe.setTitle(sr.title != null ? sr.title : "Unknown"); recipe.setSummary(sr.description);
        recipe.setImageUrl(sr.imageUrl); recipe.setCookingTime(sr.cookingTime != null ? sr.cookingTime : 30);
        recipe.setServings(sr.servings != null ? sr.servings : 4); recipe.setInstructions(sr.instructions);
        recipe.setCuisine(sr.cuisine); recipe.setCategory(sr.category != null ? sr.category.toUpperCase() : "LUNCH");
        recipe.setDifficulty(getDifficulty(sr.cookingTime));
        recipe.setIsVegetarian(sr.isVegetarian != null ? sr.isVegetarian : false);
        recipe.setIsVegan(sr.isVegan != null ? sr.isVegan : false);
        recipe.setIsGlutenFree(sr.isGlutenFree != null ? sr.isGlutenFree : false);
        recipe.setIsDairyFree(sr.isDairyFree != null ? sr.isDairyFree : false);
        recipe.setHealthScore(sr.healthScore != null ? sr.healthScore : 50.0);
        recipe.setEcoScore(sr.ecoScore != null ? sr.ecoScore : 50.0);
        recipe.setSuitableFor(sr.suitableFor); recipe.setNotSuitableFor(sr.notSuitableFor);
        recipe.setAllergenFree(sr.allergenFree); recipe.setDietaryTags(sr.dietaryTags);
        recipe.setSeasonalTags(sr.seasonalTags != null ? sr.seasonalTags : "ALL");
        recipe.setAverageRating(0.0); recipe.setReviewCount(0);
        NutritionData nd = new NutritionData();
        nd.setCalories(sr.calories); nd.setProtein(sr.protein); nd.setCarbohydrates(sr.carbs);
        nd.setFats(sr.fat); nd.setFiber(sr.fiber); nd.setSugar(sr.sugar); nd.setSodium(sr.sodium);
        nd.setSaturatedFat(sr.saturatedFat); nd.setCholesterol(sr.cholesterol);
        nd.setVitaminC(sr.vitaminC); nd.setCalcium(sr.calcium); nd.setIron(sr.iron);
        nd.setRecipe(recipe); recipe.setNutritionData(nd);
        List<RecipeIngredient> ingredients = new ArrayList<>();
        for (String ingStr : sr.ingredientStrings) {
            if (ingStr.isEmpty()) continue;
            RecipeIngredient ing = new RecipeIngredient();
            ing.setOriginalString(ingStr); ing.setName(ingStr); ing.setAmount(1.0); ing.setUnit(""); ing.setRecipe(recipe);
            ingredients.add(ing);
        }
        recipe.setIngredients(ingredients);
        return recipe;
    }

    private String callGemini(String prompt) {
        try {
            WebClient client = webClientBuilder.baseUrl("https://generativelanguage.googleapis.com").build();
            Map<String,Object> req = new HashMap<>();
            Map<String,Object> content = new HashMap<>();
            Map<String,Object> part = new HashMap<>();
            part.put("text", prompt); content.put("parts", List.of(part)); req.put("contents", List.of(content));
            Map<String,Object> gen = new HashMap<>();
            gen.put("temperature", 0.1); gen.put("maxOutputTokens", 600); req.put("generationConfig", gen);
            String response = client.post()
                    .uri("/v1beta/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey)
                    .header("Content-Type","application/json").bodyValue(req)
                    .retrieve().bodyToMono(String.class).block();
            JsonNode root = objectMapper.readTree(response);
            if (root.has("error")) { log.warn("Gemini error: {}", root.path("error").path("message").asText()); return null; }
            return root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
        } catch (Exception e) { log.error("Gemini failed: {}", e.getMessage()); return null; }
    }

    private List<String> extractUrls(String searchUrl, String selector, String pattern, int max) {
        List<String> urls = new ArrayList<>();
        try {
            Document doc = Jsoup.connect(searchUrl).userAgent("Mozilla/5.0").timeout(15000).get();
            for (Element link : doc.select(selector)) {
                String href = link.absUrl("href");
                if (href.matches(".*" + pattern + ".*") && !urls.contains(href)) {
                    urls.add(href); if (urls.size() >= max) break;
                }
            }
        } catch (Exception e) { log.warn("URL extraction failed for {}: {}", searchUrl, e.getMessage()); }
        return urls;
    }

    private boolean isDuplicate(String url) { return recipeRepository.findBySourceApiId(url).isPresent(); }

    private void setNutrition(ScrapedRecipe sr, String label, double value) {
        if (label.contains("calorie")) sr.calories = value;
        else if (label.contains("protein")) sr.protein = value;
        else if (label.contains("carbohydrate") || label.contains("carbs")) sr.carbs = value;
        else if (label.contains("total fat") || (label.contains("fat") && !label.contains("saturated"))) sr.fat = value;
        else if (label.contains("saturated")) sr.saturatedFat = value;
        else if (label.contains("fiber")) sr.fiber = value;
        else if (label.contains("sugar")) sr.sugar = value;
        else if (label.contains("sodium")) sr.sodium = value;
        else if (label.contains("cholesterol")) sr.cholesterol = value;
        else if (label.contains("vitamin c")) sr.vitaminC = value;
        else if (label.contains("calcium")) sr.calcium = value;
        else if (label.contains("iron")) sr.iron = value;
    }

    private String getText(Element el, String selector) {
        Element found = el.selectFirst(selector); return found != null ? found.text().trim() : "";
    }

    private int parseMinutes(String text) {
        if (text == null || text.isEmpty()) return 0;
        try {
            text = text.toLowerCase().trim(); int total = 0;
            if (text.contains("hour") || text.contains("hr")) {
                String[] parts = text.split("hour|hr");
                total += Integer.parseInt(parts[0].trim().replaceAll("[^0-9]","")) * 60;
                if (parts.length > 1 && !parts[1].trim().isEmpty()) total += parseNumber(parts[1]);
            } else { total = Integer.parseInt(text.replaceAll("[^0-9]","")); }
            return total;
        } catch (Exception e) { return 0; }
    }

    private int parseNumber(String text) {
        if (text == null || text.isEmpty()) return 0;
        try { return Integer.parseInt(text.replaceAll("[^0-9]","")); } catch (Exception e) { return 0; }
    }

    private double parseDouble(String text) {
        if (text == null || text.isEmpty()) return 0;
        try { return Double.parseDouble(text.replaceAll("[^0-9.]","")); } catch (Exception e) { return 0; }
    }

    private String getDifficulty(Integer minutes) {
        if (minutes == null) return "INTERMEDIATE";
        if (minutes <= 20) return "BEGINNER";
        if (minutes <= 45) return "INTERMEDIATE";
        return "ADVANCED";
    }
}
