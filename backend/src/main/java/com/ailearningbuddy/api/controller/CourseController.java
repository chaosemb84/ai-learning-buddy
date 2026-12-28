
package com.ailearningbuddy.api.controller;

import com.ailearningbuddy.api.dto.CourseCreateRequest;
import com.ailearningbuddy.api.dto.CourseResponse;
import com.ailearningbuddy.api.dto.ModuleCreateRequest;
import com.ailearningbuddy.api.dto.ModuleResponse;
import com.ailearningbuddy.api.service.CourseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    // Retrieve published courses
    @GetMapping
    public List<CourseResponse> getPublishedCourses() {
        return courseService.getPublishedCourses();
    }

    // Retrieve all courses under a learning track
    @GetMapping("/track/{trackId}")
    public List<CourseResponse> getCoursesByTrack(
            @PathVariable String trackId) {
        return courseService.getCoursesByTrack(trackId);
    }

    // Retrieve course details
    @GetMapping("/{courseId}")
    public CourseResponse getCourseById(
            @PathVariable String courseId) {
        return courseService.getCourseById(courseId);
    }

    // Create a course
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse createCourse(
            @Valid @RequestBody CourseCreateRequest request) {
        return courseService.createCourse(request);
    }

    // Create a module under a course
    @PostMapping("/{courseId}/modules")
    @ResponseStatus(HttpStatus.CREATED)
    public ModuleResponse createModule(
            @PathVariable String courseId,
            @Valid @RequestBody ModuleCreateRequest request) {
        return courseService.createModule(courseId, request);
    }

    // Retrieve modules belonging to a course
    @GetMapping("/{courseId}/modules")
    public List<ModuleResponse> getModules(
            @PathVariable String courseId) {
        return courseService.getModules(courseId);
    }

    @PatchMapping("/{courseId}/publish")
public CourseResponse publishCourse(
        @PathVariable String courseId) {

    return courseService.publishCourse(courseId);
}
}
