package com.rideshare.payment.service.impl;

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
import com.rideshare.payment.entity.SoldeChauffeur;
import com.rideshare.payment.entity.Transaction;
import com.rideshare.payment.entity.TypeTransaction;
import com.rideshare.payment.exception.InsufficientBalanceException;
import com.rideshare.payment.exception.SoldeAlreadyExistsException;
import com.rideshare.payment.exception.SoldeNotFoundException;
import com.rideshare.payment.repository.SoldeChauffeurRepository;
import com.rideshare.payment.repository.TransactionRepository;
import com.rideshare.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final SoldeChauffeurRepository soldeRepository;
    private final TransactionRepository transactionRepository;

    @Value("${commission.rate:0.10}")
    private BigDecimal commissionRate;

    @Value("${ride.create.fee:50}")
    private BigDecimal rideCreateFee;

    @Value("${min.balance.to.see.rides:100}")
    private BigDecimal minBalanceToSeeRides;

    @Value("${min.recharge.amount:1000}")
    private BigDecimal minRechargeAmount;

    @Value("${ride.price.per.km:8}")
    private BigDecimal pricePerKm;

    @Override
    @Transactional(readOnly = true)
    public SoldeResponse consulterSolde(String driverId) {
        SoldeChauffeur solde = getOuCreerSolde(driverId);
        return toSoldeResponse(solde);
    }

    @Override
    @Transactional
    public TransactionResponse recharger(RechargeRequest request) {
        if (request.montant().compareTo(minRechargeAmount) < 0) {
            throw new InsufficientBalanceException(
                    request.driverId(),
                    request.montant(),
                    minRechargeAmount
            );
        }

        SoldeChauffeur solde = getOuCreerSoldeForUpdate(request.driverId());

        solde.setMontant(solde.getMontant().add(request.montant()));
        solde.setDateMaj(Instant.now());
        soldeRepository.save(solde);

        Transaction transaction = Transaction.builder()
                .solde(solde)
                .type(TypeTransaction.RECHARGE)
                .montant(request.montant())
                .idCourseRef(null)
                .idReference(null)
                .date(Instant.now())
                .build();
        transactionRepository.save(transaction);

        return toTransactionResponse(transaction);
    }

    @Override
    @Transactional
    public TransactionResponse preleverCommission(CommissionRequest request) {
        SoldeChauffeur solde = getOuCreerSoldeForUpdate(request.driverId());

        BigDecimal montantCommission = request.montantCourse()
                .multiply(commissionRate)
                .setScale(2, RoundingMode.HALF_UP);

        if (solde.getMontant().compareTo(montantCommission) < 0) {
            throw new InsufficientBalanceException(request.driverId(), solde.getMontant(), montantCommission);
        }

        solde.setMontant(solde.getMontant().subtract(montantCommission));
        solde.setDateMaj(Instant.now());
        soldeRepository.save(solde);

        Transaction transaction = Transaction.builder()
                .solde(solde)
                .type(TypeTransaction.COMMISSION)
                .montant(montantCommission)
                .idCourseRef(request.courseId())
                .idReference(null)
                .date(Instant.now())
                .build();
        transactionRepository.save(transaction);

        return toTransactionResponse(transaction);
    }

    @Override
    @Transactional
    public TransactionResponse preleverFraisCreationRide(CreateRideRequest request) {
        SoldeChauffeur solde = getOuCreerSoldeForUpdate(request.driverId());

        if (solde.getMontant().compareTo(rideCreateFee) < 0) {
            throw new InsufficientBalanceException(request.driverId(), solde.getMontant(), rideCreateFee);
        }

        solde.setMontant(solde.getMontant().subtract(rideCreateFee));
        solde.setDateMaj(Instant.now());
        soldeRepository.save(solde);

        Transaction transaction = Transaction.builder()
                .solde(solde)
                .type(TypeTransaction.CREATE_RIDE)
                .montant(rideCreateFee)
                .idCourseRef(null)
                .idReference(request.rideId())
                .date(Instant.now())
                .build();
        transactionRepository.save(transaction);

        return toTransactionResponse(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public CanSeeRidesResponse peutVoirLesCourses(String driverId) {
        SoldeChauffeur solde = getOuCreerSolde(driverId);
        boolean allowed = solde.getMontant().compareTo(minBalanceToSeeRides) >= 0;
        return new CanSeeRidesResponse(allowed, solde.getMontant(), minBalanceToSeeRides);
    }

    @Override
    public PriceQuoteResponse calculerPrix(PriceQuoteRequest request) {
        BigDecimal montant = request.distanceKm().multiply(pricePerKm)
                .setScale(0, RoundingMode.CEILING);
        return new PriceQuoteResponse(request.distanceKm(), pricePerKm, montant, "RC");
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> historique(String driverId, Pageable pageable) {
        return transactionRepository.findBySolde_IdChauffeurOrderByDateDesc(driverId, pageable)
                .map(this::toTransactionResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SoldeResponse> listerSoldes(Pageable pageable) {
        return soldeRepository.findAll(pageable).map(this::toSoldeResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public SoldeResponse consulterSoldeParId(String soldeId) {
        return toSoldeResponse(findSolde(soldeId));
    }

    @Override
    @Transactional
    public SoldeResponse creerSolde(SoldeCreateRequest request) {
        if (soldeRepository.findByIdChauffeur(request.driverId()).isPresent()) {
            throw new SoldeAlreadyExistsException(request.driverId());
        }

        SoldeChauffeur solde = SoldeChauffeur.builder()
                .idChauffeur(request.driverId())
                .montant(request.montant())
                .dateMaj(Instant.now())
                .build();
        return toSoldeResponse(soldeRepository.save(solde));
    }

    @Override
    @Transactional
    public SoldeResponse modifierSolde(String soldeId, SoldeUpdateRequest request) {
        SoldeChauffeur solde = findSolde(soldeId);
        solde.setMontant(request.montant());
        solde.setDateMaj(Instant.now());
        return toSoldeResponse(soldeRepository.save(solde));
    }

    @Override
    @Transactional
    public void supprimerSolde(String soldeId) {
        soldeRepository.delete(findSolde(soldeId));
    }

    /** Accepts a solde PK (UUID) or a simple driverId string ("chauffeur", "1", ...). */
    private SoldeChauffeur findSolde(String soldeIdOrDriverId) {
        try {
            return soldeRepository.findById(UUID.fromString(soldeIdOrDriverId))
                    .or(() -> soldeRepository.findByIdChauffeur(soldeIdOrDriverId))
                    .orElseThrow(() -> new SoldeNotFoundException(soldeIdOrDriverId));
        } catch (IllegalArgumentException e) {
            return soldeRepository.findByIdChauffeur(soldeIdOrDriverId)
                    .orElseThrow(() -> new SoldeNotFoundException(soldeIdOrDriverId));
        }
    }

    private SoldeChauffeur getOuCreerSolde(String idChauffeur) {
        return soldeRepository.findByIdChauffeur(idChauffeur)
                .orElseGet(() -> soldeRepository.save(SoldeChauffeur.nouveauSolde(idChauffeur)));
    }

    private SoldeChauffeur getOuCreerSoldeForUpdate(String idChauffeur) {
        return soldeRepository.findByIdChauffeurForUpdate(idChauffeur)
                .orElseGet(() -> soldeRepository.save(SoldeChauffeur.nouveauSolde(idChauffeur)));
    }

    private SoldeResponse toSoldeResponse(SoldeChauffeur solde) {
        return new SoldeResponse(solde.getIdChauffeur().toString(), solde.getMontant(), solde.getDateMaj());
    }

    private TransactionResponse toTransactionResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId() != null ? transaction.getId().toString() : null,
                transaction.getType(),
                transaction.getMontant(),
                transaction.getIdCourseRef() != null ? transaction.getIdCourseRef().toString() : null,
                transaction.getDate()
        );
    }
}
