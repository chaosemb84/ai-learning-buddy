
package com.ailearningbuddy.api.config;

import com.ailearningbuddy.api.entity.LearningTrack;
import com.ailearningbuddy.api.repository.LearningTrackRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeTracks(
            LearningTrackRepository repository) {

        return args -> {

            if (repository.count() > 0) {
                System.out.println(
                    "Learning tracks already exist. Skipping initialization."
                );
                return;
            }

            List<LearningTrack> tracks = List.of(

                new LearningTrack(
                    "java",
                    "Core Java & Modern Java",
                    "Programming",
                    "Intermediate",
                    "4 Weeks",
                    "Master Java fundamentals, OOP, Collections, Streams and Java 21.",
                    65,
                    "☕",
                    "violet"
                ),

                new LearningTrack(
                    "spring",
                    "Spring Boot & Microservices",
                    "Backend",
                    "Advanced",
                    "6 Weeks",
                    "Build production-ready REST APIs and microservices.",
                    35,
                    "🌱",
                    "green"
                ),

                new LearningTrack(
                    "kafka",
                    "Apache Kafka",
                    "Messaging",
                    "Intermediate",
                    "3 Weeks",
                    "Learn producers, consumers, Kafka Streams and event-driven architecture.",
                    0,
                    "⚡",
                    "orange"
                ),

                new LearningTrack(
                    "react",
                    "React & TypeScript",
                    "Frontend",
                    "Beginner",
                    "4 Weeks",
                    "Develop modern web applications with React and TypeScript.",
                    0,
                    "⚛️",
                    "blue"
                ),

                new LearningTrack(
                    "python",
                    "Python for AI Engineering",
                    "AI Development",
                    "Beginner",
                    "5 Weeks",
                    "Learn Python, APIs, data processing and AI application development.",
                    0,
                    "🐍",
                    "yellow"
                )
            );

            repository.saveAll(tracks);

            System.out.println(
                "Successfully initialized 5 learning tracks."
            );
        };
    }
}
