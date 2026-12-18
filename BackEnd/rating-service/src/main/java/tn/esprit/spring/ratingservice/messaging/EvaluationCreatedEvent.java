package tn.esprit.spring.ratingservice.messaging;

public record EvaluationCreatedEvent(String evaluationId, String cibleId, int note,
                                     Double moyenne, long nombre) {

}
