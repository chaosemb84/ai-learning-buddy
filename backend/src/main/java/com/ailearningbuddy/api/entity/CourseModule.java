
package com.ailearningbuddy.api.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
    name = "course_modules",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_course_module_sequence",
            columnNames = {"course_id", "sequence_number"}
        )
    }
)
public class CourseModule {

    @Id
    private String id;

    @NotBlank(message = "Module title is required")
    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 2000)
    private String description;

    @Min(value = 1, message = "Sequence number must be at least 1")
    @Column(name = "sequence_number", nullable = false)
    private int sequenceNumber;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @OneToMany(
        mappedBy = "courseModule",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    @OrderBy("sequenceNumber ASC")
    private List<Lesson> lessons = new ArrayList<>();

    @PrePersist
    public void onCreate() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }
    }

    public CourseModule() {
    }

    public void addLesson(Lesson lesson) {
        lessons.add(lesson);
        lesson.setCourseModule(this);
    }

    public void removeLesson(Lesson lesson) {
        lessons.remove(lesson);
        lesson.setCourseModule(null);
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public int getSequenceNumber() { return sequenceNumber; }
    public void setSequenceNumber(int sequenceNumber) {
        this.sequenceNumber = sequenceNumber;
    }

    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }

    public List<Lesson> getLessons() { return lessons; }
    public void setLessons(List<Lesson> lessons) {
        this.lessons = lessons;
    }
}
