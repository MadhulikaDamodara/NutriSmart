package com.nutrismart.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity @Table(name="recipe_reviews") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecipeReview {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @JsonIgnore
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="recipe_id",nullable=false) private Recipe recipe;
    @Column(nullable=false) private Integer rating;
    @Column(columnDefinition="TEXT") private String reviewText;
    @CreationTimestamp private LocalDateTime createdAt;
}
