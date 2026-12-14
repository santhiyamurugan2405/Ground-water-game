package com.aquaquest.dto;

public class BadgeResponse {
    private Long id;
    private Integer levelId;
    private String name;
    private String icon;

    public BadgeResponse() {}

    public BadgeResponse(Long id, Integer levelId, String name, String icon) {
        this.id = id;
        this.levelId = levelId;
        this.name = name;
        this.icon = icon;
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
