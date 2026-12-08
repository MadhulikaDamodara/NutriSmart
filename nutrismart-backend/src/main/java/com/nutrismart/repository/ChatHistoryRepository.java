package com.nutrismart.repository;
import com.nutrismart.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByUserIdOrderByTimestampDesc(Long userId);
    List<ChatHistory> findByUserIdAndSessionIdOrderByTimestampAsc(Long userId, String sessionId);
}
