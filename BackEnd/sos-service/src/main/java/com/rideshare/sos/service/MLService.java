package com.rideshare.sos.service;

import com.rideshare.sos.ML.data.TrainingDataGenerator;
import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.ML.models.DecisionTreeModel;
import com.rideshare.sos.ML.models.LinearRegressionModel;
import com.rideshare.sos.entity.DemandeSOS;
import com.rideshare.sos.repository.DemandeSOSRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.rideshare.sos.common.exception.ResourceNotFoundException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class MLService {

    private final LinearRegressionModel costModel;
    private final DecisionTreeModel durationModel;
    private final DemandeSOSRepository demandeSOSRepository;

    public MLService(DemandeSOSRepository demandeSOSRepository) {
        this.demandeSOSRepository = demandeSOSRepository;

        List<TrainingExample> trainingData =
                TrainingDataGenerator.generate();

        this.costModel = new LinearRegressionModel(trainingData);
        this.durationModel = new DecisionTreeModel(trainingData);
    }

    @Transactional
    public PredictionResult predictAndSave(Long idDemande) {

        DemandeSOS demande = demandeSOSRepository.findById(idDemande)
                .orElseThrow(() ->
                        new ResourceNotFoundException("DemandeSOS", idDemande)
                );

        LinearRegressionModel.Prediction costPrediction =
                costModel.predict(
                        demande.getTypePanne(),
                        demande.getNiveauUrgence()
                );

        DecisionTreeModel.Prediction durationPrediction =
                durationModel.predict(
                        demande.getTypePanne(),
                        demande.getNiveauUrgence()
                );

        BigDecimal estimatedCost = BigDecimal.valueOf(
                Math.max(0, costPrediction.estimatedCost())
        ).setScale(2, RoundingMode.HALF_UP);

        int estimatedDuration = Math.max(
                0,
                durationPrediction.estimatedDuration()
        );

        demande.setCoutEstime(estimatedCost);
        demande.setDureeEstimeeMinutes(estimatedDuration);

        demandeSOSRepository.save(demande);

        return new PredictionResult(
                demande.getId(),
                estimatedCost,
                estimatedDuration
        );
    }

    public record PredictionResult(
            Long idDemande,
            BigDecimal estimatedCost,
            int estimatedDuration
    ) {
    }
}