
package com.ailearningbuddy.api.service;

import com.ailearningbuddy.api.dto.*;
import com.ailearningbuddy.api.entity.*;
import com.ailearningbuddy.api.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final CourseModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final LearningTrackRepository trackRepository;

    public CourseService(
            CourseRepository courseRepository,
            CourseModuleRepository moduleRepository,
            LessonRepository lessonRepository,
            LearningTrackRepository trackRepository) {

        this.courseRepository = courseRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.trackRepository = trackRepository;
    }

    // Create course
    public CourseResponse createCourse(CourseCreateRequest request) {

        LearningTrack track = trackRepository
                .findById(request.learningTrackId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Learning track not found"
                ));

        if (courseRepository.existsByTitleIgnoreCaseAndLearningTrack_Id(
                request.title().trim(),
                track.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Course already exists under this learning track"
            );
        }

        Course course = new Course();
        course.setTitle(request.title().trim());
        course.setDescription(request.description());
        course.setLevel(request.level());
        course.setDurationWeeks(request.durationWeeks());
        course.setStatus("DRAFT");
        course.setLearningTrack(track);

        return toCourseResponse(courseRepository.save(course));
    }

    // Retrieve published courses
    @Transactional(readOnly = true)
    public List<CourseResponse> getPublishedCourses() {

        return courseRepository
                .findByStatusOrderByTitleAsc("PUBLISHED")
                .stream()
                .map(this::toCourseResponse)
                .toList();
    }

    // Retrieve all courses for administrators, including drafts
@Transactional(readOnly = true)
public List<CourseResponse> getAllCoursesForAdmin() {
    return courseRepository.findAll()
            .stream()
            .sorted(java.util.Comparator.comparing(
                    Course::getTitle,
                    String.CASE_INSENSITIVE_ORDER
            ))
            .map(this::toCourseResponse)
            .toList();
}

    // Retrieve courses under a learning track
    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesByTrack(String trackId) {

        if (!trackRepository.existsById(trackId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Learning track not found"
            );
        }

        return courseRepository
                .findByLearningTrack_IdOrderByTitleAsc(trackId)
                .stream()
                .map(this::toCourseResponse)
                .toList();
    }

    // Retrieve course details
    @Transactional(readOnly = true)
    public CourseResponse getCourseById(String courseId) {

        Course course = findCourse(courseId);

        return toCourseResponse(course);
    }

    // Add module to course
    public ModuleResponse createModule(
            String courseId,
            ModuleCreateRequest request) {

        Course course = findCourse(courseId);

        if (moduleRepository.existsByCourse_IdAndSequenceNumber(
                courseId,
                request.sequenceNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Module sequence number already exists"
            );
        }

        CourseModule module = new CourseModule();
        module.setTitle(request.title().trim());
        module.setDescription(request.description());
        module.setSequenceNumber(request.sequenceNumber());
        module.setCourse(course);

        return toModuleResponse(moduleRepository.save(module));
    }

    // Retrieve course modules
    @Transactional(readOnly = true)
    public List<ModuleResponse> getModules(String courseId) {

        findCourse(courseId);

        return moduleRepository
                .findByCourse_IdOrderBySequenceNumberAsc(courseId)
                .stream()
                .map(this::toModuleResponse)
                .toList();
    }

    // Add lesson to module
    public LessonResponse createLesson(
            String moduleId,
            LessonCreateRequest request) {

        CourseModule module = findModule(moduleId);

        if (lessonRepository.existsByCourseModule_IdAndSequenceNumber(
                moduleId,
                request.sequenceNumber())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Lesson sequence number already exists"
            );
        }

        Lesson lesson = new Lesson();
        lesson.setTitle(request.title().trim());
        lesson.setDescription(request.description());
        lesson.setContent(request.content());
        lesson.setContentType(request.contentType());
        lesson.setDurationMinutes(request.durationMinutes());
        lesson.setSequenceNumber(request.sequenceNumber());
        lesson.setPreview(request.preview());
        lesson.setCourseModule(module);

        return toLessonResponse(lessonRepository.save(lesson));
    }

    // Retrieve lessons within a module
    @Transactional(readOnly = true)
    public List<LessonResponse> getLessons(String moduleId) {

        findModule(moduleId);

        return lessonRepository
                .findByCourseModule_IdOrderBySequenceNumberAsc(moduleId)
                .stream()
                .map(this::toLessonResponse)
                .toList();
    }

    private Course findCourse(String courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found"
                ));
    }

    private CourseModule findModule(String moduleId) {
        return moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Module not found"
                ));
    }

    private CourseResponse toCourseResponse(Course course) {

        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getLevel(),
                course.getDurationWeeks(),
                course.getStatus(),
                course.getLearningTrack().getId(),
                course.getLearningTrack().getTitle(),
                course.getModules().size()
        );
    }

    private ModuleResponse toModuleResponse(CourseModule module) {

        return new ModuleResponse(
                module.getId(),
                module.getTitle(),
                module.getDescription(),
                module.getSequenceNumber(),
                module.getLessons().size()
        );
    }

    private LessonResponse toLessonResponse(Lesson lesson) {

        return new LessonResponse(
                lesson.getId(),
                lesson.getTitle(),
                lesson.getDescription(),
                lesson.getContent(),
                lesson.getContentType(),
                lesson.getDurationMinutes(),
                lesson.getSequenceNumber(),
                lesson.isPreview()
        );
    }

    public CourseResponse publishCourse(String courseId) {

    Course course = findCourse(courseId);

    course.setStatus("PUBLISHED");

    Course savedCourse = courseRepository.save(course);

    return toCourseResponse(savedCourse);
}
}
