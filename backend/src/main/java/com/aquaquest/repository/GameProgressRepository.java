package com.aquaquest.repository;

import com.aquaquest.model.GameProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GameProgressRepository extends JpaRepository<GameProgress, Long> {
    List<GameProgress> findByUserId(Long userId);
    List<GameProgress> findByUserIdAndLevelId(Long userId, Integer levelId);
}
