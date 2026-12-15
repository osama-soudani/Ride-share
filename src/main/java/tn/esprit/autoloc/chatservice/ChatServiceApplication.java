package tn.esprit.autoloc.chatservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * Chat / Messaging Microservice — Ride Sharing Application
 *
 * Registers with the team Eureka Server on port 8761 as "CHAT-SERVICE".
 * Accessible through the team API Gateway on port 8086.
 */
@SpringBootApplication
@EnableDiscoveryClient
public class ChatServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ChatServiceApplication.class, args);
    }
}
