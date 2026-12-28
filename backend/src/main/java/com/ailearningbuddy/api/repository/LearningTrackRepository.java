
package com.ailearningbuddy.api.repository;

import com.ailearningbuddy.api.entity.LearningTrack;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LearningTrackRepository
        extends JpaRepository<LearningTrack, String> {
}
