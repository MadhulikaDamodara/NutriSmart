package com.nutrismart.repository;
import com.nutrismart.entity.GroceryList;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GroceryListRepository extends JpaRepository<GroceryList, Long> {
    List<GroceryList> findByUserIdOrderByCreatedAtDesc(Long userId);
}
