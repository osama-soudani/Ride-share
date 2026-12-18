package com.rideshare.payment.service.impl;

import com.rideshare.payment.dto.CanSeeRidesResponse;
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

    @Override
    @Transactional(readOnly = true)
    public SoldeResponse consulterSolde(String driverId) {
        SoldeChauffeur solde = getOuCreerSolde(UUID.fromString(driverId));
        return toSoldeResponse(solde);
    }

    @Override
    @Transactional
    public TransactionResponse recharger(RechargeRequest request) {
        if (request.montant().compareTo(minRechargeAmount) < 0) {
            throw new InsufficientBalanceException(
                    UUID.fromString(request.driverId()),
                    request.montant(),
                    minRechargeAmount
            );
        }

        SoldeChauffeur solde = getOuCreerSoldeForUpdate(UUID.fromString(request.driverId()));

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
        SoldeChauffeur solde = getOuCreerSoldeForUpdate(UUID.fromString(request.driverId()));

        BigDecimal montantCommission = request.montantCourse()
                .multiply(commissionRate)
                .setScale(2, RoundingMode.HALF_UP);

        if (solde.getMontant().compareTo(montantCommission) < 0) {
            throw new InsufficientBalanceException(UUID.fromString(request.driverId()), solde.getMontant(), montantCommission);
        }

        solde.setMontant(solde.getMontant().subtract(montantCommission));
        solde.setDateMaj(Instant.now());
        soldeRepository.save(solde);

        Transaction transaction = Transaction.builder()
                .solde(solde)
                .type(TypeTransaction.COMMISSION)
                .montant(montantCommission)
                .idCourseRef(UUID.fromString(request.courseId()))
                .idReference(null)
                .date(Instant.now())
                .build();
        transactionRepository.save(transaction);

        return toTransactionResponse(transaction);
    }

    @Override
    @Transactional
    public TransactionResponse preleverFraisCreationRide(CreateRideRequest request) {
        SoldeChauffeur solde = getOuCreerSoldeForUpdate(UUID.fromString(request.driverId()));

        if (solde.getMontant().compareTo(rideCreateFee) < 0) {
            throw new InsufficientBalanceException(UUID.fromString(request.driverId()), solde.getMontant(), rideCreateFee);
        }

        solde.setMontant(solde.getMontant().subtract(rideCreateFee));
        solde.setDateMaj(Instant.now());
        soldeRepository.save(solde);

        Transaction transaction = Transaction.builder()
                .solde(solde)
                .type(TypeTransaction.CREATE_RIDE)
                .montant(rideCreateFee)
                .idCourseRef(null)
                .idReference(UUID.fromString(request.rideId()))
                .date(Instant.now())
                .build();
        transactionRepository.save(transaction);

        return toTransactionResponse(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public CanSeeRidesResponse peutVoirLesCourses(String driverId) {
        SoldeChauffeur solde = getOuCreerSolde(UUID.fromString(driverId));
        boolean allowed = solde.getMontant().compareTo(minBalanceToSeeRides) >= 0;
        return new CanSeeRidesResponse(allowed, solde.getMontant(), minBalanceToSeeRides);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> historique(String driverId, Pageable pageable) {
        return transactionRepository.findBySolde_IdChauffeurOrderByDateDesc(UUID.fromString(driverId), pageable)
                .map(this::toTransactionResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SoldeResponse> listerSoldes(Pageable pageable) {
        return soldeRepository.findAll(pageable).map(this::toSoldeResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public SoldeResponse consulterSoldeParId(UUID soldeId) {
        SoldeChauffeur solde = soldeRepository.findById(soldeId)
                .orElseThrow(() -> new SoldeNotFoundException(soldeId));
        return toSoldeResponse(solde);
    }

    @Override
    @Transactional
    public SoldeResponse creerSolde(SoldeCreateRequest request) {
        if (soldeRepository.findByIdChauffeur(UUID.fromString(request.driverId())).isPresent()) {
            throw new SoldeAlreadyExistsException(UUID.fromString(request.driverId()));
        }

        SoldeChauffeur solde = SoldeChauffeur.builder()
                .idChauffeur(UUID.fromString(request.driverId()))
                .montant(request.montant())
                .dateMaj(Instant.now())
                .build();
        return toSoldeResponse(soldeRepository.save(solde));
    }

    @Override
    @Transactional
    public SoldeResponse modifierSolde(UUID soldeId, SoldeUpdateRequest request) {
        SoldeChauffeur solde = soldeRepository.findById(soldeId)
                .orElseThrow(() -> new SoldeNotFoundException(soldeId));
        solde.setMontant(request.montant());
        solde.setDateMaj(Instant.now());
        return toSoldeResponse(soldeRepository.save(solde));
    }

    @Override
    @Transactional
    public void supprimerSolde(UUID soldeId) {
        SoldeChauffeur solde = soldeRepository.findById(soldeId)
                .orElseThrow(() -> new SoldeNotFoundException(soldeId));
        soldeRepository.delete(solde);
    }

    private SoldeChauffeur getOuCreerSolde(UUID idChauffeur) {
        return soldeRepository.findByIdChauffeur(idChauffeur)
                .orElseGet(() -> soldeRepository.save(SoldeChauffeur.nouveauSolde(idChauffeur)));
    }

    private SoldeChauffeur getOuCreerSoldeForUpdate(UUID idChauffeur) {
        return soldeRepository.findByIdChauffeurForUpdate(idChauffeur)
                .orElseGet(() -> soldeRepository.save(SoldeChauffeur.nouveauSolde(idChauffeur)));
    }

    private SoldeResponse toSoldeResponse(SoldeChauffeur solde) {
        return new SoldeResponse(solde.getIdChauffeur().toString(), solde.getMontant(), solde.getDateMaj());
    }

    private TransactionResponse toTransactionResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId().toString(),
                transaction.getType(),
                transaction.getMontant(),
                transaction.getIdCourseRef() != null ? transaction.getIdCourseRef().toString() : null,
                transaction.getDate()
        );
    }
}
