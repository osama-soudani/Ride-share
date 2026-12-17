package com.rideshare.sos.keycloak;

import com.rideshare.sos.common.exception.InvalidAccountException;
import com.rideshare.sos.common.exception.KeycloakUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;

/**
 * Asks the Keycloak Admin REST API whether an account exists and has the MECANICIEN role.
 * Uses a confidential client with a service account (client_credentials) that holds the
 * realm-management "view-users" role.
 */
@Component
public class KeycloakAccountClient {

    private final RestClient http = RestClient.create();

    @Value("${keycloak.admin.server-url:http://localhost:8080}")
    private String serverUrl;

    @Value("${keycloak.admin.realm:rideshare}")
    private String realm;

    @Value("${keycloak.admin.client-id:sos-service}")
    private String clientId;

    @Value("${keycloak.admin.client-secret:}")
    private String clientSecret;

    @Value("${keycloak.admin.required-role:MECANICIEN}")
    private String requiredRole;

    /** Throws InvalidAccountException (400) if the account is unknown or is not a mechanic. */
    public void verifierCompteMecanicien(String idCompte) {
        String token = obtenirToken();

        try {
            http.get()
                    .uri(serverUrl + "/admin/realms/{realm}/users/{id}", realm, idCompte)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound e) {
            throw new InvalidAccountException("Aucun compte Keycloak n'existe avec l'id " + idCompte);
        } catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden e) {
            throw new KeycloakUnavailableException(
                    "sos-service n'a pas le droit de lire les utilisateurs Keycloak (rôle view-users manquant)", e);
        } catch (RestClientException e) {
            throw new KeycloakUnavailableException("Keycloak est injoignable", e);
        }

        List<Map<String, Object>> roles;
        try {
            roles = http.get()
                    .uri(serverUrl + "/admin/realms/{realm}/users/{id}/role-mappings/realm/composite", realm, idCompte)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {});
        } catch (RestClientException e) {
            throw new KeycloakUnavailableException("Impossible de lire les rôles Keycloak du compte " + idCompte, e);
        }

        boolean estMecanicien = roles != null
                && roles.stream().anyMatch(r -> requiredRole.equals(r.get("name")));
        if (!estMecanicien) {
            throw new InvalidAccountException(
                    "Le compte Keycloak " + idCompte + " n'a pas le rôle " + requiredRole);
        }
    }

    private String obtenirToken() {
        if (clientSecret == null || clientSecret.isBlank()) {
            throw new KeycloakUnavailableException(
                    "keycloak.admin.client-secret n'est pas configuré (variable KEYCLOAK_ADMIN_CLIENT_SECRET)", null);
        }
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "client_credentials");
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        try {
            Map<String, Object> response = http.post()
                    .uri(serverUrl + "/realms/{realm}/protocol/openid-connect/token", realm)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});
            Object token = response == null ? null : response.get("access_token");
            if (token == null) {
                throw new KeycloakUnavailableException("Keycloak n'a pas renvoyé de token de service", null);
            }
            return token.toString();
        } catch (HttpClientErrorException e) {
            throw new KeycloakUnavailableException(
                    "Le client Keycloak '" + clientId + "' est refusé (secret ou compte de service incorrect)", e);
        } catch (RestClientException e) {
            throw new KeycloakUnavailableException("Keycloak est injoignable", e);
        }
    }
}
