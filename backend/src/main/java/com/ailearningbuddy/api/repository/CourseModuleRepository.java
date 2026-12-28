
package com.ailearningbuddy.api.repository;

import com.ailearningbuddy.api.entity.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseModuleRepository
        extends JpaRepository<CourseModule, String> {

    List<CourseModule> findByCourse_IdOrderBySequenceNumberAsc(
            String courseId
    );

    boolean existsByCourse_IdAndSequenceNumber(
            String courseId,
            int sequenceNumber
    );
}
