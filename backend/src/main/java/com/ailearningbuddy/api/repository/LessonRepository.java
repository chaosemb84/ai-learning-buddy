
package com.ailearningbuddy.api.repository;

import com.ailearningbuddy.api.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, String> {

    List<Lesson> findByCourseModule_IdOrderBySequenceNumberAsc(
            String moduleId
    );

    boolean existsByCourseModule_IdAndSequenceNumber(
            String moduleId,
            int sequenceNumber
    );
}
