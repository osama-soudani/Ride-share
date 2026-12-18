package tn.esprit.spring.offretrajet.services;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LocationBoundaryTest {

    @Test
    void accepteTunisEtLaMarsa() {
        assertTrue(LocationBoundary.contains(LocationScope.TUNIS_GOVERNORATE, 36.8008, 10.1815));
        assertTrue(LocationBoundary.contains(LocationScope.TUNIS_GOVERNORATE, 36.8781, 10.3247));
    }

    @Test
    void refuseArianaBenArousEtManouba() {
        assertFalse(LocationBoundary.contains(LocationScope.TUNIS_GOVERNORATE, 36.8625, 10.1956));
        assertFalse(LocationBoundary.contains(LocationScope.TUNIS_GOVERNORATE, 36.7530, 10.2280));
        assertFalse(LocationBoundary.contains(LocationScope.TUNIS_GOVERNORATE, 36.8090, 10.1005));
    }

    @Test
    void greaterTunisInclutElMouroujArianaEtManouba() {
        assertTrue(LocationBoundary.contains(LocationScope.GREATER_TUNIS, 36.73848, 10.2065617));
        assertTrue(LocationBoundary.contains(LocationScope.GREATER_TUNIS, 36.8625, 10.1956));
        assertTrue(LocationBoundary.contains(LocationScope.GREATER_TUNIS, 36.8090, 10.1005));
    }

    @Test
    void greaterTunisRefuseUneLocaliteHorsDeLaZone() {
        assertFalse(LocationBoundary.contains(LocationScope.GREATER_TUNIS, 35.8256, 10.63699));
    }
}
