
package com.ailearningbuddy.api.controller;

import com.ailearningbuddy.api.dto.LessonCreateRequest;
import com.ailearningbuddy.api.dto.LessonResponse;
import com.ailearningbuddy.api.service.CourseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/modules/{moduleId}/lessons")
public class LessonController {

    private final CourseService courseService;

    public LessonController(CourseService courseService) {
        this.courseService = courseService;
    }

    // Create a lesson under a module
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LessonResponse createLesson(
            @PathVariable String moduleId,
            @Valid @RequestBody LessonCreateRequest request) {
        return courseService.createLesson(moduleId, request);
    }

    // Retrieve lessons belonging to a module
    @GetMapping
    public List<LessonResponse> getLessons(
            @PathVariable String moduleId) {
        return courseService.getLessons(moduleId);
    }
}
