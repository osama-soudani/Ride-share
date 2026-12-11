package tn.esprit.spring.demandecourse;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@EnableDiscoveryClient
@SpringBootApplication
public class DemandeCourseApplication {

    public static void main(String[] args) {
        SpringApplication.run(DemandeCourseApplication.class, args);
    }

}
