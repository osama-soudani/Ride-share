package com.rideshare.sos.messaging;

public record EvaluationCreatedEvent(String evaluationId, String cibleId, int note,
                                     Double moyenne, long nombre) { }