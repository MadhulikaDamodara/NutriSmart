package com.nutrismart.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="nutrition_data") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NutritionData {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @JsonIgnore
    @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="recipe_id",nullable=false) private Recipe recipe;
    private Double calories;
    private Double protein;
    private Double carbohydrates;
    private Double fats;
    private Double fiber;
    private Double sugar;
    private Double sodium;
    private Double saturatedFat;
    private Double cholesterol;
    private Double vitaminA;
    private Double vitaminC;
    private Double vitaminD;
    private Double vitaminE;
    private Double vitaminK;
    private Double vitaminB12;
    private Double folate;
    private Double calcium;
    private Double iron;
    private Double magnesium;
    private Double potassium;
    private Double zinc;
    private Double caloriesPerServing;
    private Double proteinPerServing;
}
