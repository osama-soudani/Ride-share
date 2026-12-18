package tn.esprit.spring.offretrajet.services;

public enum LocationScope {
    TUNIS_GOVERNORATE,
    GREATER_TUNIS;

    public static LocationScope fromValue(String value) {
        if (value == null || value.isBlank()) return GREATER_TUNIS;
        return LocationScope.valueOf(value.trim().toUpperCase());
    }
}
