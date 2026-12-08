package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity @Table(name="meal_plans") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MealPlan {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    private String planName;
    private LocalDate weekStartDate;
    private Integer targetCalories;
    @Column(columnDefinition="LONGTEXT") private String planDataJson;
    private Boolean isActive;
    @CreationTimestamp private LocalDateTime createdAt;
}
