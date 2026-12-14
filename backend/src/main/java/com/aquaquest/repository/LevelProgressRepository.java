package com.aquaquest.repository;

import com.aquaquest.model.LevelProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LevelProgressRepository extends JpaRepository<LevelProgress, Long> {
    List<LevelProgress> findByUserId(Long userId);
    Optional<LevelProgress> findByUserIdAndLevelId(Long userId, Integer levelId);
}
