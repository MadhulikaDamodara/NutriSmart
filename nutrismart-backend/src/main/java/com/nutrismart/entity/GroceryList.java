package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity @Table(name="grocery_lists") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class GroceryList {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    private Long mealPlanId;
    private String listName;
    @Column(columnDefinition="LONGTEXT") private String itemsJson;
    private Double totalEstimatedCost;
    private Double userBudget;
    @CreationTimestamp private LocalDateTime createdAt;
}
