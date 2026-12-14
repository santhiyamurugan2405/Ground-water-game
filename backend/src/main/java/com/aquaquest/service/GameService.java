package com.aquaquest.service;

import com.aquaquest.dto.*;
import com.aquaquest.exception.ResourceNotFoundException;
import com.aquaquest.model.*;
import com.aquaquest.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GameService {

    private static final int TOTAL_LEVELS = 5;
    private static final int LESSONS_PER_LEVEL = 5;

    private final GameProgressRepository gameProgressRepository;
    private final LevelProgressRepository levelProgressRepository;
    private final GameScoreRepository gameScoreRepository;
    private final UserRepository userRepository;
    private final BadgeRepository badgeRepository;
    private final UserBadgeRepository userBadgeRepository;

    public GameService(
            GameProgressRepository gameProgressRepository,
            LevelProgressRepository levelProgressRepository,
            GameScoreRepository gameScoreRepository,
            UserRepository userRepository,
            BadgeRepository badgeRepository,
            UserBadgeRepository userBadgeRepository) {

        this.gameProgressRepository = gameProgressRepository;
        this.levelProgressRepository = levelProgressRepository;
        this.gameScoreRepository = gameScoreRepository;
        this.userRepository = userRepository;
        this.badgeRepository = badgeRepository;
        this.userBadgeRepository = userBadgeRepository;
    }

    public List<LevelResponse> getLevels() {
        return List.of(
                new LevelResponse(1, "Save Water at Home",
                        "Water Saver", "💧", "#2ec4f1", "🏠", 5),

                new LevelResponse(2, "Rainwater Harvesting",
                        "Rainwater Hero", "🌧️", "#4a90d9", "🌧️", 5),

                new LevelResponse(3, "Water-Smart Farming",
                        "Water-Smart Farmer", "🌱", "#3cb371", "🌱", 5),

                new LevelResponse(4, "Smart Water Cities",
                        "Water Guardian", "🏙️", "#5b8def", "🏙️", 5),

                new LevelResponse(5, "Drought Challenge",
                        "AquaQuest Champion", "🏆", "#e67e22", "🌍", 5)
        );
    }

    @Transactional
    public ProgressResponse saveProgress(ProgressRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id " + request.getUserId()
                        )
                );

        // -----------------------------------------
        // 1. Save current lesson
        // -----------------------------------------

        GameProgress gp = new GameProgress();

        gp.setUser(user);
        gp.setLevelId(request.getLevelId());
        gp.setLessonId(request.getLessonId());

        gameProgressRepository.save(gp);

        // -----------------------------------------
        // 2. Check level completion
        // -----------------------------------------

        boolean levelCompleted = false;

        /*
         * IMPORTANT:
         * If the user finishes Lesson 5,
         * the current level is completed.
         *
         * We also keep the old map check as a backup.
         */
        if (request.getLessonId() != null &&
                request.getLessonId() >= LESSONS_PER_LEVEL) {

            levelCompleted = true;
        }

        if (!levelCompleted &&
                request.getCompletedLessonsByLevel() != null) {

            Integer completedLessons =
                    request.getCompletedLessonsByLevel()
                            .get(String.valueOf(request.getLevelId()));

            if (completedLessons != null &&
                    completedLessons >= LESSONS_PER_LEVEL) {

                levelCompleted = true;
            }
        }

        // -----------------------------------------
        // 3. Save completed level
        // -----------------------------------------

        if (levelCompleted) {

            LevelProgress levelProgress =
                    levelProgressRepository
                            .findByUserIdAndLevelId(
                                    user.getId(),
                                    request.getLevelId()
                            )
                            .orElseGet(() -> {

                                LevelProgress newProgress =
                                        new LevelProgress();

                                newProgress.setUser(user);
                                newProgress.setLevelId(
                                        request.getLevelId()
                                );

                                return newProgress;
                            });

            levelProgress.setCompleted(true);

            levelProgressRepository.save(levelProgress);

            // -----------------------------------------
            // 4. Award badge
            // -----------------------------------------

            badgeRepository
                    .findByLevelId(request.getLevelId())
                    .ifPresent(badge -> {

                        if (userBadgeRepository
                                .findByUserIdAndBadgeId(
                                        user.getId(),
                                        badge.getId()
                                )
                                .isEmpty()) {

                            UserBadge userBadge =
                                    new UserBadge();

                            userBadge.setUser(user);
                            userBadge.setBadge(badge);

                            userBadgeRepository.save(userBadge);
                        }
                    });
        }

        // -----------------------------------------
        // 5. Return updated progress
        // -----------------------------------------

        return getProgress(user.getId());
    }

    public ProgressResponse getProgress(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id " + userId
                        )
                );

        List<GameProgress> allProgress =
                gameProgressRepository.findByUserId(userId);

        List<LevelProgress> allLevels =
                levelProgressRepository.findByUserId(userId);

        List<GameScore> allScores =
                gameScoreRepository.findByUserId(userId);

        // -----------------------------------------
        // Completed lessons
        // -----------------------------------------

        Map<String, Integer> completedLessonsByLevel =
                new HashMap<>();

        for (GameProgress progress : allProgress) {

            String levelKey =
                    String.valueOf(progress.getLevelId());

            completedLessonsByLevel.merge(
                    levelKey,
                    1,
                    Integer::sum
            );
        }

        // -----------------------------------------
        // Completed levels
        // -----------------------------------------

        int levelsCompleted = 0;
        int highestCompleted = 0;

        for (LevelProgress levelProgress : allLevels) {

            if (Boolean.TRUE.equals(
                    levelProgress.getCompleted())) {

                levelsCompleted++;

                highestCompleted = Math.max(
                        highestCompleted,
                        levelProgress.getLevelId()
                );
            }
        }

        // -----------------------------------------
        // Unlock next level
        // -----------------------------------------

        int unlockedLevel;

        if (highestCompleted == 0) {
            unlockedLevel = 1;
        } else {
            unlockedLevel = Math.min(
                    highestCompleted + 1,
                    TOTAL_LEVELS
            );
        }

        // -----------------------------------------
        // Total lessons
        // -----------------------------------------

        int lessonsCompleted =
                completedLessonsByLevel
                        .values()
                        .stream()
                        .mapToInt(Integer::intValue)
                        .sum();

        // -----------------------------------------
        // Total points
        // -----------------------------------------

        int totalPoints =
                allScores
                        .stream()
                        .mapToInt(GameScore::getScore)
                        .sum();

        // -----------------------------------------
        // Response
        // -----------------------------------------

        ProgressResponse response =
                new ProgressResponse();

        response.setUserId(userId);

        response.setCompletedLessonsByLevel(
                completedLessonsByLevel
        );

        response.setUnlockedLevel(
                unlockedLevel
        );

        response.setLevelsCompleted(
                levelsCompleted
        );

        response.setLessonsCompleted(
                lessonsCompleted
        );

        response.setTotalPoints(
                totalPoints
        );

        return response;
    }

    @Transactional
    public void saveScore(ScoreRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with id " +
                                        request.getUserId()
                        )
                );

        GameScore score = new GameScore();

        score.setUser(user);
        score.setLevelId(request.getLevelId());
        score.setScore(request.getScore());

        gameScoreRepository.save(score);
    }
}