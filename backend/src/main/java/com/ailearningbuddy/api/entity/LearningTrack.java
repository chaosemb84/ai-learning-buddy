
package com.ailearningbuddy.api.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "learning_tracks")
public class LearningTrack {

    @Id
private String id;

@NotBlank(message = "Track title is required")
@Column(nullable = false)
private String title;

private String category;
private String level;
private String duration;

@Column(length = 1000)
private String description;

@Min(value = 0, message = "Progress cannot be below 0")
@Max(value = 100, message = "Progress cannot exceed 100")
private int progress;

private String icon;
private String accent;

    public LearningTrack() {
    }

    public LearningTrack(String id, String title, String category,
            String level, String duration, String description,
            int progress, String icon, String accent) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.level = level;
        this.duration = duration;
        this.description = description;
        this.progress = progress;
        this.icon = icon;
        this.accent = accent;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getProgress() { return progress; }
    public void setProgress(int progress) { this.progress = progress; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public String getAccent() { return accent; }
    public void setAccent(String accent) { this.accent = accent; }
}
