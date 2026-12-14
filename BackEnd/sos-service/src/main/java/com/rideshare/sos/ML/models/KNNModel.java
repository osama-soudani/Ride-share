package com.rideshare.sos.ML.models;


import com.rideshare.sos.entity.enums.NiveauUrgence;
import com.rideshare.sos.entity.enums.TypePanne;
import com.rideshare.sos.ML.data.TrainingExample;

import java.util.Comparator;
import java.util.List;

public class KNNModel {

    private final int k;
    private final List<TrainingExample> trainingData;

    public KNNModel(List<TrainingExample> trainingData, int k) {

        if (trainingData == null || trainingData.isEmpty()) {
            throw new IllegalArgumentException(
                    "Training data cannot be empty"
            );
        }

        if (k <= 0 || k > trainingData.size()) {
            throw new IllegalArgumentException(
                    "Invalid K value"
            );
        }

        this.trainingData = List.copyOf(trainingData);
        this.k = k;
    }

    public Prediction predict(
            TypePanne typePanne,
            NiveauUrgence niveauUrgence,
            boolean useUrgency
    ) {

        List<TrainingExample> nearestNeighbors =
                trainingData.stream()
                        .sorted(Comparator.comparingInt(example ->
                                calculateDistance(
                                        typePanne,
                                        niveauUrgence,
                                        example,
                                        useUrgency
                                )
                        ))
                        .limit(k)
                        .toList();

        double averageCost = nearestNeighbors.stream()
                .mapToDouble(TrainingExample::cout)
                .average()
                .orElse(0);

        double averageDuration = nearestNeighbors.stream()
                .mapToInt(TrainingExample::dureeMinutes)
                .average()
                .orElse(0);

        double minCost = nearestNeighbors.stream()
                .mapToDouble(TrainingExample::cout)
                .min()
                .orElse(0);

        double maxCost = nearestNeighbors.stream()
                .mapToDouble(TrainingExample::cout)
                .max()
                .orElse(0);

        int minDuration = nearestNeighbors.stream()
                .mapToInt(TrainingExample::dureeMinutes)
                .min()
                .orElse(0);

        int maxDuration = nearestNeighbors.stream()
                .mapToInt(TrainingExample::dureeMinutes)
                .max()
                .orElse(0);

        return new Prediction(
                Math.round(averageCost * 100.0) / 100.0,
                (int) Math.round(averageDuration),
                minCost,
                maxCost,
                minDuration,
                maxDuration
        );
    }


    private int calculateDistance(
            TypePanne requestedType,
            NiveauUrgence requestedUrgency,
            TrainingExample example,
            boolean useUrgency
    ) {
        int distance = 0;

        // Breakdown type has the highest importance.
        if (requestedType != example.typePanne()) {
            distance += 10;
        }

        // Urgency has a smaller importance.
        if (useUrgency &&
                requestedUrgency != example.niveauUrgence()) {
            distance += 1;
        }

        return distance;
    }


    public record Prediction(
            double estimatedCost,
            int estimatedDuration,
            double minCost,
            double maxCost,
            int minDuration,
            int maxDuration
    ) {
    }
}
