package com.nutrismart.entity;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="family_profiles") @Data @NoArgsConstructor @AllArgsConstructor @Builder
public class FamilyProfile {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @Column(nullable=false) private String name;
    private Integer age;
    private String gender;
    private String ageGroup;
    @Column(length=500) private String healthConditions;
    @Column(length=500) private String allergies;
    private String relationship;
}
