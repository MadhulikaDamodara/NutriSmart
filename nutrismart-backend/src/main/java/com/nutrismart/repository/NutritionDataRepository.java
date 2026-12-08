package com.nutrismart.repository;
import com.nutrismart.entity.NutritionData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface NutritionDataRepository extends JpaRepository<NutritionData, Long> {
    Optional<NutritionData> findByRecipeId(Long recipeId);
}
