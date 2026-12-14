package com.aquaquest.repository;

import com.aquaquest.model.Badge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BadgeRepository extends JpaRepository<Badge, Long> {
    Optional<Badge> findByLevelId(Integer levelId);
}
