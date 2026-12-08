package com.nutrismart.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="recipe_ingredients") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RecipeIngredient {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @JsonIgnore
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="recipe_id") private Recipe recipe;
    private String name;
    private Double amount;
    private String unit;
    private String imageUrl;
    private String originalString;
}
