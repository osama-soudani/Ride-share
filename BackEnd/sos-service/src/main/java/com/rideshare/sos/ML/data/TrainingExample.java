package com.rideshare.sos.ML.data;

import com.rideshare.sos.entity.enums.TypePanne;
import com.rideshare.sos.entity.enums.NiveauUrgence;

public record TrainingExample(
        TypePanne typePanne,
        NiveauUrgence niveauUrgence,
        double cout,
        int dureeMinutes
) {}
