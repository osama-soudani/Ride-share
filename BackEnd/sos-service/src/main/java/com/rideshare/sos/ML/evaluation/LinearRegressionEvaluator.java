
package com.rideshare.sos.ML.evaluation;

import com.rideshare.sos.ML.data.TrainingDataGenerator;
import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.ML.models.LinearRegressionModel;

import java.util.List;

public class LinearRegressionEvaluator {

    public static void main(String[] args) {

        // 1. Generate dataset
        List<TrainingExample> dataset =
                TrainingDataGenerator.generate();

        // 2. Split dataset
        DatasetSplitter.DatasetSplit split =
                DatasetSplitter.split(
                        dataset,
                        0.70,
                        0.15,
                        42
                );

        System.out.println("========== LINEAR REGRESSION EXPERIMENT ==========");
        System.out.println("Total examples: " + dataset.size());
        System.out.println("Training examples: " + split.trainingData().size());
        System.out.println("Validation examples: " + split.validationData().size());
        System.out.println("Testing examples: " + split.testingData().size());

        // 3. Train model
        LinearRegressionModel model =
                new LinearRegressionModel(split.trainingData());

        // 4. Validation evaluation
        System.out.println("\n========== VALIDATION RESULTS ==========");

        EvaluationMetrics costValidation =
                evaluate(model, split.validationData(), true);

        EvaluationMetrics durationValidation =
                evaluate(model, split.validationData(), false);

        printMetrics("COST", costValidation);
        printMetrics("DURATION", durationValidation);

        // 5. Final test evaluation
        System.out.println("\n========== FINAL TEST RESULTS ==========");

        EvaluationMetrics costTest =
                evaluate(model, split.testingData(), true);

        EvaluationMetrics durationTest =
                evaluate(model, split.testingData(), false);

        printMetrics("COST", costTest);
        printMetrics("DURATION", durationTest);

        System.out.println("\n========== EXPERIMENT FINISHED ==========");
    }

    private static EvaluationMetrics evaluate(
            LinearRegressionModel model,
            List<TrainingExample> data,
            boolean predictCost
    ) {

        double absoluteErrorSum = 0;
        double squaredErrorSum = 0;

        for (TrainingExample example : data) {

            LinearRegressionModel.Prediction prediction =
                    model.predict(
                            example.typePanne(),
                            example.niveauUrgence()
                    );

            double actual;
            double predicted;

            if (predictCost) {
                actual = example.cout();
                predicted = prediction.estimatedCost();
            } else {
                actual = example.dureeMinutes();
                predicted = prediction.estimatedDuration();
            }

            double error = actual - predicted;

            absoluteErrorSum += Math.abs(error);
            squaredErrorSum += error * error;
        }

        double mae = absoluteErrorSum / data.size();
        double rmse = Math.sqrt(squaredErrorSum / data.size());

        return new EvaluationMetrics(mae, rmse);
    }

    private static void printMetrics(
            String target,
            EvaluationMetrics metrics
    ) {
        System.out.println("\n" + target + ":");
        System.out.printf("MAE: %.2f%n", metrics.mae());
        System.out.printf("RMSE: %.2f%n", metrics.rmse());
    }

    private record EvaluationMetrics(
            double mae,
            double rmse
    ) {}
}
