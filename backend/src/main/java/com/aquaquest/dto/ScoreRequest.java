package com.aquaquest.dto;

public class ScoreRequest {
    private Long userId;
    private Integer levelId;
    private Integer score;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Integer getLevelId() { return levelId; }
    public void setLevelId(Integer levelId) { this.levelId = levelId; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
}
