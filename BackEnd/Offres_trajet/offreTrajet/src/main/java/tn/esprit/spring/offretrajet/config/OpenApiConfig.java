package tn.esprit.spring.offretrajet.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI offreTrajetOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("driver-offer-service")
                .description("API des offres de trajet de la plateforme RideShare")
                .version("1.0"));
    }
}