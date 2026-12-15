package tn.esprit.spring.offretrajet.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;

@Schema(description = "Prix indicatif par place pour une distance donnée")
public record PrixSuggereResponse(
        double distanceKm,
        BigDecimal prixSuggere,
        BigDecimal prixMinCorrect,
        BigDecimal prixMaxCorrect,
        String devise) {}