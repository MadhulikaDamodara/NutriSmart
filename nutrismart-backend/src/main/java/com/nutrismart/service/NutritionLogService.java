package com.nutrismart.service;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;

@Service @RequiredArgsConstructor
public class NutritionLogService {
    private final NutritionLogRepository nutritionLogRepository;
    private final UserRepository userRepository;
    private final RecipeRepository recipeRepository;

    public NutritionLog logMeal(Long userId, Long recipeId, String mealType, Double servings, LocalDate date) {
        User user = userRepository.findById(userId).orElseThrow();
        Recipe recipe = recipeRepository.findById(recipeId).orElseThrow();
        double multiplier = servings != null ? servings : 1.0;
        var nd = recipe.getNutritionData();
        NutritionLog log = NutritionLog.builder()
                .user(user).recipe(recipe)
                .logDate(date != null ? date : LocalDate.now())
                .mealType(mealType).servingsConsumed(multiplier)
                .caloriesConsumed(nd != null && nd.getCalories() != null ? nd.getCalories() * multiplier : 0)
                .proteinConsumed(nd != null && nd.getProtein() != null ? nd.getProtein() * multiplier : 0)
                .carbsConsumed(nd != null && nd.getCarbohydrates() != null ? nd.getCarbohydrates() * multiplier : 0)
                .fatsConsumed(nd != null && nd.getFats() != null ? nd.getFats() * multiplier : 0)
                .build();
        return nutritionLogRepository.save(log);
    }

    public NutritionLog logWater(Long userId, Integer waterMl) {
        User user = userRepository.findById(userId).orElseThrow();
        return nutritionLogRepository.save(NutritionLog.builder()
                .user(user).logDate(LocalDate.now()).mealType("WATER")
                .waterIntakeMl(waterMl).caloriesConsumed(0.0).build());
    }

    public Map<String,Object> getDailySummary(Long userId, LocalDate date) {
        List<NutritionLog> logs = nutritionLogRepository.findByUserIdAndLogDate(userId, date);
        double cal = logs.stream().mapToDouble(l -> l.getCaloriesConsumed() != null ? l.getCaloriesConsumed() : 0).sum();
        double pro = logs.stream().mapToDouble(l -> l.getProteinConsumed() != null ? l.getProteinConsumed() : 0).sum();
        double carb = logs.stream().mapToDouble(l -> l.getCarbsConsumed() != null ? l.getCarbsConsumed() : 0).sum();
        double fat = logs.stream().mapToDouble(l -> l.getFatsConsumed() != null ? l.getFatsConsumed() : 0).sum();
        int water = logs.stream().mapToInt(l -> l.getWaterIntakeMl() != null ? l.getWaterIntakeMl() : 0).sum();
        Map<String,Object> summary = new HashMap<>();
        summary.put("date", date.toString());
        summary.put("totalCalories", Math.round(cal));
        summary.put("totalProtein", Math.round(pro * 10.0) / 10.0);
        summary.put("totalCarbs", Math.round(carb * 10.0) / 10.0);
        summary.put("totalFats", Math.round(fat * 10.0) / 10.0);
        summary.put("totalWaterMl", water);
        summary.put("meals", logs);
        return summary;
    }

    public List<Map<String,Object>> getWeeklyProgress(Long userId) {
        LocalDate today = LocalDate.now();
        return today.minusDays(6).datesUntil(today.plusDays(1))
                .map(date -> getDailySummary(userId, date)).toList();
    }
}
