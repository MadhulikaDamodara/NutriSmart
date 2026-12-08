package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity @Table(name="saved_recipes",uniqueConstraints={@UniqueConstraint(columnNames={"user_id","recipe_id"})})
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SavedRecipe {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="recipe_id",nullable=false) private Recipe recipe;
    @CreationTimestamp private LocalDateTime savedAt;
}
