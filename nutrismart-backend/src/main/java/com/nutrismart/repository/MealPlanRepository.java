package com.nutrismart.repository;
import com.nutrismart.entity.MealPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface MealPlanRepository extends JpaRepository<MealPlan, Long> {
    List<MealPlan> findByUserId(Long userId);
    Optional<MealPlan> findByUserIdAndIsActiveTrue(Long userId);
}
