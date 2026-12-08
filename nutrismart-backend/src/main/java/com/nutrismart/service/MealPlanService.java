package com.nutrismart.service;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;

@Service @RequiredArgsConstructor @Slf4j
public class MealPlanService {
    private final MealPlanRepository mealPlanRepository;
    private final GroceryListRepository groceryListRepository;
    private final UserRepository userRepository;
    private final RecipeRepository recipeRepository;
    private final ObjectMapper objectMapper;

    public MealPlan saveMealPlan(Long userId, String planName, String planDataJson, Integer targetCalories) {
        User user = userRepository.findById(userId).orElseThrow();
        mealPlanRepository.findByUserIdAndIsActiveTrue(userId).ifPresent(old -> {
            old.setIsActive(false); mealPlanRepository.save(old);
        });
        return mealPlanRepository.save(MealPlan.builder()
                .user(user).planName(planName != null ? planName : "My Meal Plan")
                .weekStartDate(LocalDate.now()).targetCalories(targetCalories)
                .planDataJson(planDataJson).isActive(true).build());
    }

    public Optional<MealPlan> getActivePlan(Long userId) { return mealPlanRepository.findByUserIdAndIsActiveTrue(userId); }
    public List<MealPlan> getAllPlans(Long userId) { return mealPlanRepository.findByUserId(userId); }

    public GroceryList generateGroceryList(Long userId, Long mealPlanId, Double budget) {
        User user = userRepository.findById(userId).orElseThrow();
        MealPlan plan = mealPlanRepository.findById(mealPlanId).orElseThrow();
        List<Map<String,Object>> groceryItems = new ArrayList<>();
        double totalCost = 0.0;
        try {
            Map<?,?> planData = objectMapper.readValue(plan.getPlanDataJson(), Map.class);
            Set<Long> recipeIds = new HashSet<>();
            for (Object day : planData.values()) {
                if (day instanceof Map) {
                    for (Object recipeId : ((Map<?,?>)day).values()) {
                        if (recipeId != null) {
                            try { recipeIds.add(Long.parseLong(recipeId.toString())); }
                            catch (NumberFormatException ignored) {}
                        }
                    }
                }
            }
            Map<String,Map<String,Object>> ingredientMap = new HashMap<>();
            for (Long recipeId : recipeIds) {
                recipeRepository.findById(recipeId).ifPresent(recipe -> {
                    if (recipe.getIngredients() != null) {
                        recipe.getIngredients().forEach(ing -> {
                            String key = ing.getName() != null ? ing.getName().toLowerCase() : "unknown";
                            if (!ingredientMap.containsKey(key)) {
                                Map<String,Object> item = new HashMap<>();
                                item.put("name", ing.getName());
                                item.put("quantity", ing.getAmount() + " " + ing.getUnit());
                                item.put("estimatedCost", estimateCost(ing.getName()));
                                item.put("purchased", false);
                                ingredientMap.put(key, item);
                            }
                        });
                    }
                });
            }
            groceryItems.addAll(ingredientMap.values());
            totalCost = groceryItems.stream().mapToDouble(i -> (Double)i.getOrDefault("estimatedCost",0.0)).sum();
        } catch (Exception e) { log.error("Grocery list error: {}", e.getMessage()); }

        GroceryList gl = GroceryList.builder()
                .user(user).mealPlanId(mealPlanId)
                .listName("Grocery List - Week of " + plan.getWeekStartDate())
                .totalEstimatedCost(Math.round(totalCost * 100.0) / 100.0)
                .userBudget(budget).build();
        try { gl.setItemsJson(objectMapper.writeValueAsString(groceryItems)); }
        catch (Exception e) { gl.setItemsJson("[]"); }
        return groceryListRepository.save(gl);
    }

    private Double estimateCost(String name) {
        if (name == null) return 20.0;
        String n = name.toLowerCase();
        if (n.contains("chicken") || n.contains("meat") || n.contains("fish")) return 120.0 + Math.random()*80;
        if (n.contains("milk") || n.contains("yogurt") || n.contains("cheese")) return 40.0 + Math.random()*30;
        if (n.contains("oil") || n.contains("butter")) return 20.0 + Math.random()*15;
        if (n.contains("rice") || n.contains("wheat") || n.contains("flour")) return 30.0 + Math.random()*20;
        return 20.0 + Math.random()*30;
    }
}
