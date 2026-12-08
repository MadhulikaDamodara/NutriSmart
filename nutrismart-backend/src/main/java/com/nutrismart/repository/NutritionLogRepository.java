package com.nutrismart.repository;
import com.nutrismart.entity.NutritionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface NutritionLogRepository extends JpaRepository<NutritionLog, Long> {
    List<NutritionLog> findByUserIdAndLogDate(Long userId, LocalDate date);
    List<NutritionLog> findByUserIdAndLogDateBetween(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT SUM(n.caloriesConsumed) FROM NutritionLog n WHERE n.user.id=:userId AND n.logDate=:date")
    Double getTotalCaloriesForDay(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT SUM(n.waterIntakeMl) FROM NutritionLog n WHERE n.user.id=:userId AND n.logDate=:date")
    Integer getTotalWaterForDay(@Param("userId") Long userId, @Param("date") LocalDate date);
}
