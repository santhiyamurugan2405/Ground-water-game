package com.aquaquest.service;

import com.aquaquest.model.Badge;
import com.aquaquest.repository.BadgeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.Map;

@Configuration
public class DataSeeder {

    private static final Map<Integer, String[]> BADGES = Map.of(
            1, new String[]{"Water Saver", "💧"},
            2, new String[]{"Rainwater Hero", "🌧️"},
            3, new String[]{"Water-Smart Farmer", "🌱"},
            4, new String[]{"Water Guardian", "🏙️"},
            5, new String[]{"AquaQuest Champion", "🏆"}
    );

    @Bean
    CommandLineRunner seedBadges(BadgeRepository badgeRepository) {
        return args -> {
            for (Map.Entry<Integer, String[]> entry : BADGES.entrySet()) {
                int levelId = entry.getKey();
                if (badgeRepository.findByLevelId(levelId).isEmpty()) {
                    Badge b = new Badge();
                    b.setLevelId(levelId);
                    b.setName(entry.getValue()[0]);
                    b.setIcon(entry.getValue()[1]);
                    badgeRepository.save(b);
                }
            }
        };
    }
}
