package com.aquaquest.dto;

import java.util.Map;

public class ProgressResponse {
    private Long userId;
    private Map<String, Integer> completedLessonsByLevel;
    private Integer unlockedLevel;
    private Integer levelsCompleted;
    private Integer lessonsCompleted;
    private Integer totalPoints;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Map<String, Integer> getCompletedLessonsByLevel() { return completedLessonsByLevel; }
    public void setCompletedLessonsByLevel(Map<String, Integer> completedLessonsByLevel) { this.completedLessonsByLevel = completedLessonsByLevel; }
    public Integer getUnlockedLevel() { return unlockedLevel; }
    public void setUnlockedLevel(Integer unlockedLevel) { this.unlockedLevel = unlockedLevel; }
    public Integer getLevelsCompleted() { return levelsCompleted; }
    public void setLevelsCompleted(Integer levelsCompleted) { this.levelsCompleted = levelsCompleted; }
    public Integer getLessonsCompleted() { return lessonsCompleted; }
    public void setLessonsCompleted(Integer lessonsCompleted) { this.lessonsCompleted = lessonsCompleted; }
    public Integer getTotalPoints() { return totalPoints; }
    public void setTotalPoints(Integer totalPoints) { this.totalPoints = totalPoints; }
}
