package com.rideshare.sos.ML.evaluation;


import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.ML.models.KNNModel;

import java.util.List;

public class EvaluationMetrics {

    public static double maeCost(
            List<TrainingExample> actual,
            List<KNNModel.Prediction> predictions
    ) {

        validate(actual, predictions);

        double totalError = 0;

        for (int i = 0; i < actual.size(); i++) {

            totalError += Math.abs(
                    actual.get(i).cout() -
                            predictions.get(i).estimatedCost()
            );
        }

        return totalError / actual.size();
    }

    public static double rmseCost(
            List<TrainingExample> actual,
            List<KNNModel.Prediction> predictions
    ) {

        validate(actual, predictions);

        double totalSquaredError = 0;

        for (int i = 0; i < actual.size(); i++) {

            double error =
                    actual.get(i).cout() -
                            predictions.get(i).estimatedCost();

            totalSquaredError += error * error;
        }

        return Math.sqrt(totalSquaredError / actual.size());
    }

    public static double maeDuration(
            List<TrainingExample> actual,
            List<KNNModel.Prediction> predictions
    ) {

        validate(actual, predictions);

        double totalError = 0;

        for (int i = 0; i < actual.size(); i++) {

            totalError += Math.abs(
                    actual.get(i).dureeMinutes() -
                            predictions.get(i).estimatedDuration()
            );
        }

        return totalError / actual.size();
    }

    public static double rmseDuration(
            List<TrainingExample> actual,
            List<KNNModel.Prediction> predictions
    ) {

        validate(actual, predictions);

        double totalSquaredError = 0;

        for (int i = 0; i < actual.size(); i++) {

            double error =
                    actual.get(i).dureeMinutes() -
                            predictions.get(i).estimatedDuration();

            totalSquaredError += error * error;
        }

        return Math.sqrt(totalSquaredError / actual.size());
    }

    private static void validate(
            List<TrainingExample> actual,
            List<KNNModel.Prediction> predictions
    ) {

        if (actual == null ||
                predictions == null ||
                actual.isEmpty() ||
                actual.size() != predictions.size()) {

            throw new IllegalArgumentException(
                    "Actual and predicted data must have equal non-zero sizes"
            );
        }
    }
}
