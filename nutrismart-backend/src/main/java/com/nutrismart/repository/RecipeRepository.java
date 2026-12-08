package com.nutrismart.repository;
import com.nutrismart.entity.Recipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecipeRepository extends JpaRepository<Recipe, Long> {
    Optional<Recipe> findBySourceApiId(String sourceApiId);
    Page<Recipe> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    @Query("SELECT r FROM Recipe r WHERE " +
           "(:title IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%',:title,'%'))) AND " +
           "(:cuisine IS NULL OR LOWER(r.cuisine)=LOWER(:cuisine)) AND " +
           "(:category IS NULL OR LOWER(r.category)=LOWER(:category)) AND " +
           "(:difficulty IS NULL OR LOWER(r.difficulty)=LOWER(:difficulty)) AND " +
           "(:maxTime IS NULL OR r.cookingTime<=:maxTime) AND " +
           "(:isVegetarian IS NULL OR r.isVegetarian=:isVegetarian) AND " +
           "(:isVegan IS NULL OR r.isVegan=:isVegan) AND " +
           "(:isGlutenFree IS NULL OR r.isGlutenFree=:isGlutenFree)")
    Page<Recipe> searchRecipes(
            @Param("title") String title, @Param("cuisine") String cuisine,
            @Param("category") String category, @Param("difficulty") String difficulty,
            @Param("maxTime") Integer maxTime, @Param("isVegetarian") Boolean isVegetarian,
            @Param("isVegan") Boolean isVegan, @Param("isGlutenFree") Boolean isGlutenFree,
            Pageable pageable);

    @Query("SELECT r FROM Recipe r WHERE r.suitableFor LIKE %:condition%")
    Page<Recipe> findBySuitableForCondition(@Param("condition") String condition, Pageable pageable);

    List<Recipe> findTop10ByOrderByAverageRatingDesc();
    List<Recipe> findTop10ByOrderByHealthScoreDesc();

    @Query("SELECT r FROM Recipe r WHERE r.seasonalTags LIKE %:season%")
    List<Recipe> findBySeasonalTag(@Param("season") String season);
}
