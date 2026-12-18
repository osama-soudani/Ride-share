package com.rideshare.sos.messaging;

import com.rideshare.sos.config.RabbitConfig;
import com.rideshare.sos.repository.ProfilMecanicienRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class EvaluationEventListener {

    private static final Logger log = LoggerFactory.getLogger(EvaluationEventListener.class);
    private final ProfilMecanicienRepository repository;

    public EvaluationEventListener(ProfilMecanicienRepository repository) {
        this.repository = repository;
    }

    @RabbitListener(queues = RabbitConfig.QUEUE)
    @Transactional
    public void onEvaluationCreated(EvaluationCreatedEvent event) {
        log.info("Événement reçu de rating-service : {}", event);

        repository.findByIdCompte(event.cibleId()).ifPresentOrElse(
                mecanicien -> {
                    mecanicien.setNoteMoyenne(event.moyenne());
                    log.info("Mécanicien #{} : noteMoyenne = {} ({} avis)",
                            mecanicien.getId(), event.moyenne(), event.nombre());
                },
                () -> log.info("La cible {} n'est pas un mécanicien : événement ignoré", event.cibleId())
        );
    }
}