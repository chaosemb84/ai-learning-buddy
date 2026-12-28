
package com.ailearningbuddy.api.repository;

import com.ailearningbuddy.api.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {

    List<Course> findByStatusOrderByTitleAsc(String status);

    List<Course> findByLearningTrack_IdOrderByTitleAsc(String trackId);

    List<Course> findByLearningTrack_IdAndStatusOrderByTitleAsc(
            String trackId,
            String status
    );

    boolean existsByTitleIgnoreCaseAndLearningTrack_Id(
            String title,
            String trackId
    );
}
