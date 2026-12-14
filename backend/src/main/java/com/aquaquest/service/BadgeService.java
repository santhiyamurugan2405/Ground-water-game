package com.aquaquest.service;

import com.aquaquest.dto.BadgeResponse;
import com.aquaquest.exception.ResourceNotFoundException;
import com.aquaquest.model.User;
import com.aquaquest.repository.BadgeRepository;
import com.aquaquest.repository.UserBadgeRepository;
import com.aquaquest.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BadgeService {

    private final BadgeRepository badgeRepository;
    private final UserBadgeRepository userBadgeRepository;
    private final UserRepository userRepository;

    public BadgeService(BadgeRepository badgeRepository, UserBadgeRepository userBadgeRepository,
                        UserRepository userRepository) {
        this.badgeRepository = badgeRepository;
        this.userBadgeRepository = userBadgeRepository;
        this.userRepository = userRepository;
    }

    public List<BadgeResponse> getAllBadges() {
        return badgeRepository.findAll().stream()
                .map(b -> new BadgeResponse(b.getId(), b.getLevelId(), b.getName(), b.getIcon()))
                .toList();
    }

    public List<BadgeResponse> getUserBadges(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + userId));
        return userBadgeRepository.findByUserId(userId).stream()
                .map(ub -> new BadgeResponse(
                        ub.getBadge().getId(),
                        ub.getBadge().getLevelId(),
                        ub.getBadge().getName(),
                        ub.getBadge().getIcon()))
                .toList();
    }
}
