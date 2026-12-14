package com.rideshare.sos.ML.data;

import com.rideshare.sos.entity.enums.NiveauUrgence;
import com.rideshare.sos.entity.enums.TypePanne;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class TrainingDataGenerator {

    private static final int EXAMPLES_PER_TYPE = 50;

    // Fixed seed so we generate the same dataset each time.
    private static final Random random = new Random(42);

    public static List<TrainingExample> generate() {

        List<TrainingExample> examples = new ArrayList<>();

        for (TypePanne type : TypePanne.values()) {

            for (int i = 0; i < EXAMPLES_PER_TYPE; i++) {

                double cout;
                int duree;

                switch (type) {

                    case BATTERIE -> {
                        cout = randomCost(80, 200);
                        duree = randomDuration(20, 60);
                    }

                    case CREVAISON -> {
                        cout = randomCost(30, 100);
                        duree = randomDuration(15, 45);
                    }

                    case MECANIQUE -> {
                        cout = randomCost(300, 900);
                        duree = randomDuration(60, 240);
                    }

                    case PANNE_SECHE -> {
                        cout = randomCost(20, 80);
                        duree = randomDuration(10, 30);
                    }

                    case ACCIDENT -> {
                        cout = randomCost(400, 1500);
                        duree = randomDuration(90, 300);
                    }

                    case AUTRE -> {
                        cout = randomCost(50, 300);
                        duree = randomDuration(30, 120);
                    }

                    default -> throw new IllegalStateException(
                            "Unexpected breakdown type: " + type
                    );
                }

                NiveauUrgence urgence = randomUrgency();

                examples.add(new TrainingExample(
                        type,
                        urgence,
                        cout,
                        duree
                ));
            }
        }

        return examples;
    }

    private static double randomCost(double min, double max) {
        double value = min + random.nextDouble() * (max - min);
        return Math.round(value * 100.0) / 100.0;
    }

    private static int randomDuration(int min, int max) {
        return random.nextInt(min, max + 1);
    }

    private static NiveauUrgence randomUrgency() {
        NiveauUrgence[] levels = NiveauUrgence.values();

        return levels[random.nextInt(levels.length)];
    }
}