package com.rideshare.sos.ML.evaluation;




import com.rideshare.sos.ML.data.TrainingDataGenerator;
import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.ML.models.KNNModel;

import java.util.ArrayList;
import java.util.List;

public class KNNEvaluator {

    private static final int[] K_VALUES = {
            1, 3, 5, 7, 9, 11
    };

    public static void main(String[] args) {

        // 1. Generate dataset
        List<TrainingExample> dataset =
                TrainingDataGenerator.generate();

        System.out.println("========== KNN EXPERIMENT ==========");
        System.out.println("Total examples: " + dataset.size());

        // 2. Split dataset
        DatasetSplitter.DatasetSplit split =
                DatasetSplitter.split(
                        dataset,
                        0.70,
                        0.15,
                        42
                );

        List<TrainingExample> training =
                split.trainingData();

        List<TrainingExample> validation =
                split.validationData();

        List<TrainingExample> testing =
                split.testingData();

        System.out.println("Training examples: " + training.size());
        System.out.println("Validation examples: " + validation.size());
        System.out.println("Testing examples: " + testing.size());

        // 3. Test different K values and urgency configurations
        EvaluationResult bestCost = null;
        EvaluationResult bestDuration = null;

        System.out.println("\n========== VALIDATION RESULTS ==========");

        System.out.printf(
                "%-8s %-15s %-15s %-15s %-15s%n",
                "K",
                "Urgency",
                "Cost MAE",
                "Duration MAE",
                "Cost RMSE"
        );

        for (int k : K_VALUES) {

            for (boolean useUrgency : new boolean[]{false, true}) {

                KNNModel model = new KNNModel(training, k);

                EvaluationResult result =
                        evaluate(model, validation, k, useUrgency);

                System.out.printf(
                        "%-8d %-15s %-15.2f %-15.2f %-15.2f%n",
                        k,
                        useUrgency ? "YES" : "NO",
                        result.costMae(),
                        result.durationMae(),
                        result.costRmse()
                );

                if (bestCost == null ||
                        result.costMae() < bestCost.costMae()) {

                    bestCost = result;
                }

                if (bestDuration == null ||
                        result.durationMae() < bestDuration.durationMae()) {

                    bestDuration = result;
                }
            }
        }

        // 4. Final evaluation on unseen testing data
        System.out.println("\n========== FINAL TEST RESULTS ==========");

        System.out.println("\nBEST CONFIGURATION FOR COST:");
        printTestResults(bestCost, training, testing);

        System.out.println("\nBEST CONFIGURATION FOR DURATION:");
        printTestResults(bestDuration, training, testing);

        System.out.println("\n========== EXPERIMENT FINISHED ==========");
    }

    private static EvaluationResult evaluate(
            KNNModel model,
            List<TrainingExample> examples,
            int k,
            boolean useUrgency
    ) {

        List<KNNModel.Prediction> predictions =
                makePredictions(model, examples, useUrgency);

        return new EvaluationResult(
                k,
                useUrgency,
                EvaluationMetrics.maeCost(examples, predictions),
                EvaluationMetrics.maeDuration(examples, predictions),
                EvaluationMetrics.rmseCost(examples, predictions),
                EvaluationMetrics.rmseDuration(examples, predictions)
        );
    }

    private static List<KNNModel.Prediction> makePredictions(
            KNNModel model,
            List<TrainingExample> examples,
            boolean useUrgency
    ) {

        List<KNNModel.Prediction> predictions = new ArrayList<>();

        for (TrainingExample example : examples) {

            KNNModel.Prediction prediction =
                    model.predict(
                            example.typePanne(),
                            example.niveauUrgence(),
                            useUrgency
                    );

            predictions.add(prediction);
        }

        return predictions;
    }

    private static void printTestResults(
            EvaluationResult selected,
            List<TrainingExample> training,
            List<TrainingExample> testing
    ) {

        KNNModel model =
                new KNNModel(training, selected.k());

        List<KNNModel.Prediction> predictions =
                makePredictions(
                        model,
                        testing,
                        selected.useUrgency()
                );

        System.out.println("Selected K: " + selected.k());
        System.out.println("Use urgency: " + selected.useUrgency());

        System.out.printf(
                "Test Cost MAE: %.2f DT%n",
                EvaluationMetrics.maeCost(testing, predictions)
        );

        System.out.printf(
                "Test Cost RMSE: %.2f DT%n",
                EvaluationMetrics.rmseCost(testing, predictions)
        );

        System.out.printf(
                "Test Duration MAE: %.2f minutes%n",
                EvaluationMetrics.maeDuration(testing, predictions)
        );

        System.out.printf(
                "Test Duration RMSE: %.2f minutes%n",
                EvaluationMetrics.rmseDuration(testing, predictions)
        );
    }

    private record EvaluationResult(
            int k,
            boolean useUrgency,
            double costMae,
            double durationMae,
            double costRmse,
            double durationRmse
    ) {
    }
}
