
package com.rideshare.sos.ML.models;

import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.entity.enums.NiveauUrgence;
import com.rideshare.sos.entity.enums.TypePanne;

import weka.classifiers.functions.LinearRegression;
import weka.core.Attribute;
import weka.core.DenseInstance;
import weka.core.Instances;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class LinearRegressionModel {

    private final LinearRegression costModel;
    private final LinearRegression durationModel;

    private final ArrayList<Attribute> attributes;

    public LinearRegressionModel(List<TrainingExample> trainingData) {

        attributes = createAttributes();

        Instances costDataset =
                createDataset("CostDataset", trainingData, true);

        Instances durationDataset =
                createDataset("DurationDataset", trainingData, false);

        costModel = new LinearRegression();
        durationModel = new LinearRegression();

        try {
            costModel.buildClassifier(costDataset);
            durationModel.buildClassifier(durationDataset);
        } catch (Exception e) {
            throw new RuntimeException(
                    "Error training Linear Regression", e
            );
        }
    }

    private ArrayList<Attribute> createAttributes() {

        ArrayList<Attribute> attrs = new ArrayList<>();

        List<String> breakdownTypes =
                Arrays.stream(TypePanne.values())
                        .map(Enum::name)
                        .toList();

        List<String> urgencyLevels =
                Arrays.stream(NiveauUrgence.values())
                        .map(Enum::name)
                        .toList();

        attrs.add(new Attribute("typePanne", breakdownTypes));
        attrs.add(new Attribute("niveauUrgence", urgencyLevels));
        attrs.add(new Attribute("target"));

        return attrs;
    }

    private Instances createDataset(
            String name,
            List<TrainingExample> data,
            boolean predictCost
    ) {

        Instances dataset = new Instances(
                name,
                attributes,
                data.size()
        );

        dataset.setClassIndex(2);

        for (TrainingExample example : data) {

            double[] values = new double[3];

            values[0] = attributes.get(0)
                    .indexOfValue(example.typePanne().name());

            values[1] = attributes.get(1)
                    .indexOfValue(example.niveauUrgence().name());

            values[2] = predictCost
                    ? example.cout()
                    : example.dureeMinutes();

            dataset.add(new DenseInstance(1.0, values));
        }

        return dataset;
    }

    public Prediction predict(
            TypePanne typePanne,
            NiveauUrgence niveauUrgence
    ) {

        try {
            Instances emptyDataset = new Instances(
                    "PredictionDataset",
                    attributes,
                    0
            );

            emptyDataset.setClassIndex(2);

            double[] values = new double[3];

            values[0] = attributes.get(0)
                    .indexOfValue(typePanne.name());

            values[1] = attributes.get(1)
                    .indexOfValue(niveauUrgence.name());

            values[2] = Double.NaN;

            emptyDataset.add(new DenseInstance(1.0, values));

            double estimatedCost =
                    costModel.classifyInstance(
                            emptyDataset.instance(0)
                    );

            double estimatedDuration =
                    durationModel.classifyInstance(
                            emptyDataset.instance(0)
                    );

            return new Prediction(
                    estimatedCost,
                    (int) Math.round(estimatedDuration)
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "Error making Linear Regression prediction", e
            );
        }
    }

    public record Prediction(
            double estimatedCost,
            int estimatedDuration
    ) {}
}
