package com.rideshare.sos.ML.models;


import com.rideshare.sos.ML.data.TrainingExample;
import com.rideshare.sos.entity.enums.NiveauUrgence;
import com.rideshare.sos.entity.enums.TypePanne;

import weka.classifiers.trees.REPTree;
import weka.core.Attribute;
import weka.core.DenseInstance;
import weka.core.Instances;

import java.util.ArrayList;
import java.util.List;

public class DecisionTreeModel {

    private final REPTree costModel;
    private final REPTree durationModel;

    private final ArrayList<Attribute> attributes;

    public DecisionTreeModel(List<TrainingExample> trainingData) {

        attributes = createAttributes();

        Instances costDataset =
                createDataset("CostDataset", trainingData, true);

        Instances durationDataset =
                createDataset("DurationDataset", trainingData, false);

        costModel = new REPTree();
        durationModel = new REPTree();

        try {
            costModel.buildClassifier(costDataset);
            durationModel.buildClassifier(durationDataset);
        } catch (Exception e) {
            throw new RuntimeException(
                    "Error training Decision Tree", e
            );
        }
    }

    private ArrayList<Attribute> createAttributes() {

        ArrayList<Attribute> attrs = new ArrayList<>();

        List<String> breakdownTypes =
                List.of(
                        java.util.Arrays.stream(TypePanne.values())
                                .map(Enum::name)
                                .toArray(String[]::new)
                );

        List<String> urgencyLevels =
                List.of(
                        java.util.Arrays.stream(NiveauUrgence.values())
                                .map(Enum::name)
                                .toArray(String[]::new)
                );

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

            DenseInstance instance =
                    new DenseInstance(1.0, values);

            emptyDataset.add(instance);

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
                    "Error making Decision Tree prediction", e
            );
        }
    }

    public record Prediction(
            double estimatedCost,
            int estimatedDuration
    ) {}
}

