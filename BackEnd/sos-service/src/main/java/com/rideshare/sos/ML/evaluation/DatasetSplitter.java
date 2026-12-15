package com.rideshare.sos.ML.evaluation;



import com.rideshare.sos.ML.data.TrainingExample;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

public class DatasetSplitter {

    public static DatasetSplit split(
            List<TrainingExample> dataset,
            double trainingRatio,
            double validationRatio,
            long seed
    ) {

        if (dataset == null || dataset.size() < 3) {
            throw new IllegalArgumentException(
                    "Dataset must contain at least 3 examples"
            );
        }

        if (trainingRatio <= 0 ||
                validationRatio <= 0 ||
                trainingRatio + validationRatio >= 1) {

            throw new IllegalArgumentException(
                    "Invalid split ratios"
            );
        }

        List<TrainingExample> shuffled =
                new ArrayList<>(dataset);

        Collections.shuffle(shuffled, new Random(seed));

        int trainingEnd =
                (int) (shuffled.size() * trainingRatio);

        int validationEnd =
                (int) (shuffled.size() *
                        (trainingRatio + validationRatio));

        List<TrainingExample> training =
                new ArrayList<>(
                        shuffled.subList(0, trainingEnd)
                );

        List<TrainingExample> validation =
                new ArrayList<>(
                        shuffled.subList(trainingEnd, validationEnd)
                );

        List<TrainingExample> testing =
                new ArrayList<>(
                        shuffled.subList(validationEnd, shuffled.size())
                );

        return new DatasetSplit(
                training,
                validation,
                testing
        );
    }

    public record DatasetSplit(
            List<TrainingExample> trainingData,
            List<TrainingExample> validationData,
            List<TrainingExample> testingData
    ) {
    }
}

