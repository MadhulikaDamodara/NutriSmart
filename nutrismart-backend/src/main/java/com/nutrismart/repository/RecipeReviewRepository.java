package com.nutrismart.repository;
import com.nutrismart.entity.RecipeReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RecipeReviewRepository extends JpaRepository<RecipeReview, Long> {
    List<RecipeReview> findByRecipeIdOrderByCreatedAtDesc(Long recipeId);

    @Query("SELECT AVG(r.rating) FROM RecipeReview r WHERE r.recipe.id=:recipeId")
    Double getAverageRatingForRecipe(@Param("recipeId") Long recipeId);

    boolean existsByUserIdAndRecipeId(Long userId, Long recipeId);
}
