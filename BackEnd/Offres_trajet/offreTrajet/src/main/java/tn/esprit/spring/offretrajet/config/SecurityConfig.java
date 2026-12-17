package tn.esprit.spring.offretrajet.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.context.annotation.Profile;

import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Configuration
@EnableMethodSecurity
@Profile("!dev")
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/h2-console", "/h2-console/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/driver-offers/mine", "/api/driver-offers/mine/**")
                        .hasAnyRole("CHAUFFEUR", "ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/driver-offers/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/driver-offers/**")
                        .hasAnyRole("CHAUFFEUR", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/driver-offers/**")
                        .hasAnyRole("CHAUFFEUR", "ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/driver-offers/**")
                        .hasAnyRole("CHAUFFEUR", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/driver-offers/**")
                        .hasAnyRole("CHAUFFEUR", "ADMIN")
                        .anyRequest().authenticated()
                )
                .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())))
                .build();
    }

    private Converter<Jwt, AbstractAuthenticationToken> jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(this::extractAuthorities);
        return converter;
    }

    private Collection<org.springframework.security.core.GrantedAuthority> extractAuthorities(Jwt jwt) {
        JwtGrantedAuthoritiesConverter defaultConverter = new JwtGrantedAuthoritiesConverter();
        Collection<org.springframework.security.core.GrantedAuthority> defaultAuthorities =
                defaultConverter.convert(jwt);

        var realmAccess = jwt.getClaimAsMap("realm_access");
        Object rolesClaim = realmAccess == null ? null : realmAccess.get("roles");
        List<String> realmRoles = rolesClaim instanceof List<?> roles
                ? roles.stream().filter(String.class::isInstance).map(String.class::cast).toList()
                : List.of();

        var realmAuthorities = realmRoles.stream()
                .map(role -> new org.springframework.security.core.authority.SimpleGrantedAuthority(
                        "ROLE_" + role.toUpperCase()));
        return Stream.concat(
                defaultAuthorities == null ? Stream.empty() : defaultAuthorities.stream(),
                realmAuthorities
        ).collect(Collectors.toSet());
    }
}
