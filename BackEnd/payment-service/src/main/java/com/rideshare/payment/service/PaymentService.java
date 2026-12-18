package com.rideshare.payment.service;

import com.rideshare.payment.dto.CanSeeRidesResponse;
import com.rideshare.payment.dto.PriceQuoteRequest;
import com.rideshare.payment.dto.PriceQuoteResponse;
import com.rideshare.payment.dto.CommissionRequest;
import com.rideshare.payment.dto.CreateRideRequest;
import com.rideshare.payment.dto.RechargeRequest;
import com.rideshare.payment.dto.SoldeCreateRequest;
import com.rideshare.payment.dto.SoldeResponse;
import com.rideshare.payment.dto.SoldeUpdateRequest;
import com.rideshare.payment.dto.TransactionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PaymentService {

    SoldeResponse consulterSolde(String driverId);

    TransactionResponse recharger(RechargeRequest request);

    TransactionResponse preleverCommission(CommissionRequest request);

    TransactionResponse preleverFraisCreationRide(CreateRideRequest request);

    CanSeeRidesResponse peutVoirLesCourses(String driverId);

    PriceQuoteResponse calculerPrix(PriceQuoteRequest request);

    Page<TransactionResponse> historique(String driverId, Pageable pageable);

    Page<SoldeResponse> listerSoldes(Pageable pageable);

    SoldeResponse consulterSoldeParId(String soldeIdOrDriverId);

    SoldeResponse creerSolde(SoldeCreateRequest request);

    SoldeResponse modifierSolde(String soldeIdOrDriverId, SoldeUpdateRequest request);

    void supprimerSolde(String soldeIdOrDriverId);
}
