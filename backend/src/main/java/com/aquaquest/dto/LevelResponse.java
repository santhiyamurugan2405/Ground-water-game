package com.aquaquest.dto;

public class LevelResponse {
    private Integer id;
    private String name;
    private String badge;
    private String badgeIcon;
    private String color;
    private String icon;
    private Integer lessonCount;

    public LevelResponse() {}

    public LevelResponse(Integer id, String name, String badge, String badgeIcon, String color, String icon, Integer lessonCount) {
        this.id = id;
        this.name = name;
        this.badge = badge;
        this.badgeIcon = badgeIcon;
        this.color = color;
        this.icon = icon;
        this.lessonCount = lessonCount;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }
    public String getBadgeIcon() { return badgeIcon; }
    public void setBadgeIcon(String badgeIcon) { this.badgeIcon = badgeIcon; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public Integer getLessonCount() { return lessonCount; }
    public void setLessonCount(Integer lessonCount) { this.lessonCount = lessonCount; }
}
