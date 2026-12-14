package com.aquaquest.model;

import jakarta.persistence.*;

@Entity
@Table(name = "badges")
public class Badge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "level_id", nullable = false, unique = true)
    private Integer levelId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String icon;

    public Badge() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getLevelId() { return levelId; }
    public void setLevelId(Integer levelId) { this.levelId = levelId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
}
