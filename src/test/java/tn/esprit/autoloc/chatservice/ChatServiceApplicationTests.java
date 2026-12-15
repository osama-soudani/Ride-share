package tn.esprit.autoloc.chatservice;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

/**
 * Verifies that the Spring application context loads without errors.
 * Uses H2 in-memory database to avoid requiring a running MySQL instance during CI.
 *
 * NOTE: To run against the real chat_db, remove the @TestPropertySource
 * annotation and ensure XAMPP MySQL is running.
 */
@SpringBootTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
    // Disable Eureka during tests
    "eureka.client.enabled=false",
    "spring.cloud.discovery.enabled=false"
})
class ChatServiceApplicationTests {

    @Test
    void contextLoads() {
        // If this passes, all beans wired correctly
    }
}
