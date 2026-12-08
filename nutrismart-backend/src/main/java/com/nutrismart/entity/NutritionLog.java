package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="nutrition_logs") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NutritionLog {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="recipe_id") private Recipe recipe;
    private LocalDate logDate;
    private String mealType;
    private Double servingsConsumed;
    private Double caloriesConsumed;
    private Double proteinConsumed;
    private Double carbsConsumed;
    private Double fatsConsumed;
    private Integer waterIntakeMl;
    @CreationTimestamp private LocalDateTime createdAt;
}
