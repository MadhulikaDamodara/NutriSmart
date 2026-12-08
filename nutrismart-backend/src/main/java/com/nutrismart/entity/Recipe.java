package com.nutrismart.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.List;

@Entity @Table(name="recipes") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Recipe {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false) private String title;
    @Column(columnDefinition="TEXT") private String summary;
    private String cuisine;
    private String category;
    private String difficulty;
    private Integer cookingTime;
    private Integer servings;
    @Column(columnDefinition="LONGTEXT") private String instructions;
    private String imageUrl;
    @Column(unique=true) private String sourceApiId;
    private String sourceUrl;
    private Double healthScore;
    @Column(length=500) private String suitableFor;
    @Column(length=500) private String notSuitableFor;
    @Column(length=500) private String dietaryTags;
    @Column(length=500) private String allergenFree;
    private Boolean isVegetarian;
    private Boolean isVegan;
    private Boolean isGlutenFree;
    private Boolean isDairyFree;
    private String seasonalTags;
    private Double ecoScore;
    private Double carbonFootprint;
    private Double waterConsumption;
    @CreationTimestamp private LocalDateTime createdAt;
    private Double averageRating;
    private Integer reviewCount;

    @JsonIgnore
    @OneToOne(mappedBy="recipe",cascade=CascadeType.ALL,fetch=FetchType.LAZY)
    private NutritionData nutritionData;

    @JsonIgnore
    @OneToMany(mappedBy="recipe",cascade=CascadeType.ALL,fetch=FetchType.LAZY)
    private List<RecipeIngredient> ingredients;

    @JsonIgnore
    @OneToMany(mappedBy="recipe",cascade=CascadeType.ALL,fetch=FetchType.LAZY)
    private List<RecipeReview> reviews;
}
