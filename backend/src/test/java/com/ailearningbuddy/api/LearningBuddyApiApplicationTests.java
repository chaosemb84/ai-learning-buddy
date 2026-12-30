package com.ailearningbuddy.api;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

@SpringBootTest
@ActiveProfiles("test")
class LearningBuddyApiApplicationTests {

    @Autowired
    private CorsConfigurationSource corsConfigurationSource;

    @Test
    void contextLoads() {
    }

    @Test
    void corsAllowsCodespacesAndLocalFrontendOrigins() {
        assertOriginAllowed(
                "https://different-codespace-5173.app.github.dev");
        assertOriginAllowed("http://localhost:5173");
        assertOriginAllowed("http://127.0.0.1:5173");
    }

    @Test
    void corsRejectsUntrustedOrigins() {
        MockHttpServletRequest request =
                new MockHttpServletRequest("POST", "/api/auth/login");
        request.addHeader(HttpHeaders.ORIGIN, "https://example.com");

        CorsConfiguration configuration =
                corsConfigurationSource.getCorsConfiguration(request);

        Assertions.assertNotNull(configuration);
        Assertions.assertNull(
                configuration.checkOrigin("https://example.com"));
    }

    private void assertOriginAllowed(String origin) {
        MockHttpServletRequest request =
                new MockHttpServletRequest("POST", "/api/auth/login");
        request.addHeader(HttpHeaders.ORIGIN, origin);

        CorsConfiguration configuration =
                corsConfigurationSource.getCorsConfiguration(request);

        Assertions.assertNotNull(configuration);
        Assertions.assertEquals(origin, configuration.checkOrigin(origin));
    }
}