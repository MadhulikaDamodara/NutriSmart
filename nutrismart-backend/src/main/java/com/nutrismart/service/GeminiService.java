package com.nutrismart.service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.*;

@Service @RequiredArgsConstructor @Slf4j
public class GeminiService {
    @Value("${gemini.api.key}") private String apiKey;
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;
    private final ChatHistoryRepository chatHistoryRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    public String chat(String userMessage, Long userId, String sessionId) {
        try {
            User user = userRepository.findById(userId).orElseThrow();
            UserProfile profile = userProfileRepository.findByUserId(userId).orElse(null);
            String prompt = buildSystemContext(user, profile) + "\n\nUser: " + userMessage;
            String response = callGemini(prompt);
            ChatHistory history = ChatHistory.builder()
                    .user(user).userMessage(userMessage).aiResponse(response).sessionId(sessionId).build();
            chatHistoryRepository.save(history);
            return response;
        } catch (Exception e) {
            log.error("Chat error: {}", e.getMessage());
            return "I'm sorry, I'm having trouble connecting right now. Please try again.";
        }
    }

    public String generateMealPlan(Long userId, Integer targetCalories, String goal) {
        try {
            UserProfile profile = userProfileRepository.findByUserId(userId).orElse(null);
            return callGemini(buildMealPlanPrompt(profile, targetCalories, goal));
        } catch (Exception e) {
            return "Unable to generate meal plan. Please try again.";
        }
    }

    public String suggestSubstitute(String ingredient, String reason) {
        return callGemini("As a nutrition expert, suggest 3 healthy substitutes for '" + ingredient +
                "' because the user " + reason + ". Explain benefits for each.");
    }

    public String generateLeftoverRecipes(List<String> ingredients) {
        return callGemini("Suggest 3 healthy recipes using these ingredients: " +
                String.join(", ", ingredients) + ". Include cooking time and nutritional benefits.");
    }

    public String callGemini(String prompt) {
        try {
            WebClient client = webClientBuilder
                    .baseUrl("https://generativelanguage.googleapis.com").build();

            Map<String,Object> requestBody = new HashMap<>();
            Map<String,Object> content = new HashMap<>();
            Map<String,Object> part = new HashMap<>();
            part.put("text", prompt);
            content.put("parts", List.of(part));
            requestBody.put("contents", List.of(content));

            Map<String,Object> genConfig = new HashMap<>();
            genConfig.put("temperature", 0.7);
            genConfig.put("maxOutputTokens", 1024);
            requestBody.put("generationConfig", genConfig);

            String response = client.post()
                    .uri("/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey)
                    .header("Content-Type","application/json")
                    .bodyValue(requestBody)
                    .retrieve().bodyToMono(String.class).block();

            JsonNode root = objectMapper.readTree(response);
            if (root.has("error")) {
                log.error("Gemini error: {}", root.path("error").path("message").asText());
                return "Service temporarily unavailable. Please try again later.";
            }

            return root.path("candidates").path(0).path("content").path("parts")
                       .path(0).path("text").asText("I couldn't generate a response.");
        } catch (Exception e) {
            log.error("Gemini call failed: {}", e.getMessage());
            return "Service temporarily unavailable.";
        }
    }

    private String buildSystemContext(User user, UserProfile profile) {
        StringBuilder ctx = new StringBuilder();
        ctx.append("You are NutriBot, an expert AI nutritionist for NutriSmart app. ");
        ctx.append("Be friendly, encouraging, and evidence-based. ");
        ctx.append("\nUser: ").append(user.getName());
        if (profile != null) {
            if (profile.getAge() != null) ctx.append(", Age: ").append(profile.getAge());
            if (profile.getGoal() != null) ctx.append(", Goal: ").append(profile.getGoal());
            if (profile.getHealthConditions() != null) ctx.append(", Health: ").append(profile.getHealthConditions());
            if (profile.getAllergies() != null) ctx.append(", Allergies: ").append(profile.getAllergies());
            if (profile.getDailyCalorieTarget() != null) ctx.append(", Daily calories: ").append(profile.getDailyCalorieTarget());
        }
        return ctx.toString();
    }

    private String buildMealPlanPrompt(UserProfile profile, Integer calories, String goal) {
        StringBuilder p = new StringBuilder();
        p.append("Create a detailed 7-day meal plan (Monday to Sunday).\n");
        if (calories != null) p.append("Daily calorie target: ").append(calories).append("\n");
        if (goal != null) p.append("Goal: ").append(goal).append("\n");
        if (profile != null) {
            if (profile.getHealthConditions() != null) p.append("Health conditions: ").append(profile.getHealthConditions()).append("\n");
            if (profile.getAllergies() != null) p.append("Avoid allergens: ").append(profile.getAllergies()).append("\n");
        }
        p.append("\nFor each day include: Breakfast, Morning snack, Lunch, Evening snack, Dinner with calories.");
        return p.toString();
    }
}
