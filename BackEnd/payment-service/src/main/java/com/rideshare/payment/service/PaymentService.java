package com.rideshare.payment.service;

import com.rideshare.payment.dto.CanSeeRidesResponse;
import com.rideshare.payment.dto.CommissionRequest;
import com.rideshare.payment.dto.CreateRideRequest;
import com.rideshare.payment.dto.RechargeRequest;
import com.rideshare.payment.dto.SoldeCreateRequest;
import com.rideshare.payment.dto.SoldeResponse;
import com.rideshare.payment.dto.SoldeUpdateRequest;
import com.rideshare.payment.dto.TransactionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface PaymentService {

    /**
     * Retourne le solde d'un chauffeur. Crée un solde à zéro s'il n'en existe
     * pas encore (premier appel pour ce chauffeur).
     */
    SoldeResponse consulterSolde(UUID driverId);

    /**
     * Enregistre une recharge et augmente le solde du chauffeur.
     * Le montant doit être >= min.recharge.amount (par défaut 1000 RC = 10 TND).
     */
    TransactionResponse recharger(RechargeRequest request);

    /**
     * Prélève la commission liée à une course terminée (10% du montantCourse).
     * Lève InsufficientBalanceException si le solde est insuffisant.
     */
    TransactionResponse preleverCommission(CommissionRequest request);

    /**
     * Prélève les frais forfaitaires de création de course (50 RC par défaut).
     * Lève InsufficientBalanceException si le solde est insuffisant.
     */
    TransactionResponse preleverFraisCreationRide(CreateRideRequest request);

    /**
     * Indique si le chauffeur peut voir les courses disponibles
     * (solde >= min.balance.to.see.rides, par défaut 100 RC).
     */
    CanSeeRidesResponse peutVoirLesCourses(UUID driverId);

    Page<TransactionResponse> historique(UUID driverId, Pageable pageable);

    Page<SoldeResponse> listerSoldes(Pageable pageable);

    SoldeResponse consulterSoldeParId(UUID soldeId);

    SoldeResponse creerSolde(SoldeCreateRequest request);

    SoldeResponse modifierSolde(UUID soldeId, SoldeUpdateRequest request);

    void supprimerSolde(UUID soldeId);
}
