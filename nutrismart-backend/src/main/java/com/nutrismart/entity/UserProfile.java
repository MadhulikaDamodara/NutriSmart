package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="user_profiles") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfile {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    private Integer age;
    private String gender;
    private Double height;
    private Double weight;
    private String activityLevel;
    private String goal;
    private Integer dailyCalorieTarget;
    private Integer dailyProteinTarget;
    private Integer dailyWaterTarget;
    @Column(length=500) private String healthConditions;
    @Column(length=500) private String allergies;
    @Column(length=500) private String dietaryPreferences;
}
