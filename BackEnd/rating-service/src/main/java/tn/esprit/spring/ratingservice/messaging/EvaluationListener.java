package tn.esprit.spring.ratingservice.messaging;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import tn.esprit.spring.ratingservice.config.RabbitConfig;

@Component
public class EvaluationListener {

    @RabbitListener(queues = RabbitConfig.QUEUE)
    public void onEvaluationCreated(EvaluationCreatedEvent event) {
        System.out.println("Évaluation reçue : " + event);
    }
}