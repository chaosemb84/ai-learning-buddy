
package com.ailearningbuddy.api.service;

import com.ailearningbuddy.api.entity.LearningTrack;
import com.ailearningbuddy.api.repository.LearningTrackRepository;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class LearningTrackService {

    private final LearningTrackRepository repository;

    public LearningTrackService(LearningTrackRepository repository) {
        this.repository = repository;
    }

    // Retrieve all learning tracks
    public List<LearningTrack> getAllTracks() {
        return repository.findAll();
    }

    // Retrieve a track by ID
    public Optional<LearningTrack> getTrackById(String id) {
        return repository.findById(id);
    }

    // Create or update a learning track
    public LearningTrack saveTrack(LearningTrack track) {
        return repository.save(track);
    }

    // Delete a learning track
    public void deleteTrack(String id) {
        repository.deleteById(id);
    }
}
