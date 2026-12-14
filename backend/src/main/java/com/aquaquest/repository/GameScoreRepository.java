package com.aquaquest.repository;

import com.aquaquest.model.GameScore;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GameScoreRepository extends JpaRepository<GameScore, Long> {
    List<GameScore> findByUserId(Long userId);
}
