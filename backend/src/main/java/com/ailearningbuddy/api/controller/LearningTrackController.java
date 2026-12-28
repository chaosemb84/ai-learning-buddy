
package com.ailearningbuddy.api.controller;

import com.ailearningbuddy.api.entity.LearningTrack;
import com.ailearningbuddy.api.service.LearningTrackService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/tracks")
public class LearningTrackController {

    private final LearningTrackService service;

    public LearningTrackController(LearningTrackService service) {
        this.service = service;
    }

    // Get all learning tracks
    @GetMapping
    public List<LearningTrack> getAllTracks() {
        return service.getAllTracks();
    }

    // Get learning track by ID
    @GetMapping("/{id}")
    public ResponseEntity<LearningTrack> getTrackById(
            @PathVariable String id) {

        return service.getTrackById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Create or update a learning track
   @PostMapping
public LearningTrack saveTrack(
        @Valid @RequestBody LearningTrack track) {
    return service.saveTrack(track);
}

    // Delete learning track
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTrack(
            @PathVariable String id) {

        service.deleteTrack(id);
        return ResponseEntity.noContent().build();
    }


@PutMapping("/{id}")
public ResponseEntity<LearningTrack> updateTrack(
        @PathVariable String id,
        @Valid @RequestBody LearningTrack track) {

    return service.getTrackById(id)
            .map(existingTrack -> {
                track.setId(id);
                return ResponseEntity.ok(
                        service.saveTrack(track)
                );
            })
            .orElse(ResponseEntity.notFound().build());
}

}
