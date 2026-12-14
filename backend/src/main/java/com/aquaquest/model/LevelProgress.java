package com.aquaquest.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "level_progress",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "level_id"})
    }
)
public class LevelProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "level_id", nullable = false)
    private Integer levelId;

    @Column(name = "is_completed", nullable = false)
    private Boolean completed = false;

    public LevelProgress() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Integer getLevelId() {
        return levelId;
    }

    public void setLevelId(Integer levelId) {
        this.levelId = levelId;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }
}