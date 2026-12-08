package com.nutrismart.service;
import com.nutrismart.entity.*;
import com.nutrismart.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service @RequiredArgsConstructor
public class RecipeReviewService {
    private final RecipeReviewRepository reviewRepository;
    private final RecipeRepository recipeRepository;
    private final UserRepository userRepository;

    public RecipeReview addReview(Long userId, Long recipeId, Integer rating, String reviewText) {
        if (reviewRepository.existsByUserIdAndRecipeId(userId, recipeId))
            throw new RuntimeException("You have already reviewed this recipe.");
        User user = userRepository.findById(userId).orElseThrow();
        Recipe recipe = recipeRepository.findById(recipeId).orElseThrow();
        RecipeReview review = reviewRepository.save(RecipeReview.builder()
                .user(user).recipe(recipe).rating(rating).reviewText(reviewText).build());
        Double avg = reviewRepository.getAverageRatingForRecipe(recipeId);
        recipe.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        recipe.setReviewCount(recipe.getReviewCount() != null ? recipe.getReviewCount() + 1 : 1);
        recipeRepository.save(recipe);
        return review;
    }

    public List<RecipeReview> getReviewsForRecipe(Long recipeId) {
        return reviewRepository.findByRecipeIdOrderByCreatedAtDesc(recipeId);
    }
}
