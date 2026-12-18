package com.rideshare.sos.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {
    public static final String EXCHANGE = "rating.exchange";        // même nom que dans rating-service
    public static final String QUEUE = "sos.evaluation.created";    // queue propre à sos-service
    public static final String ROUTING_KEY = "evaluation.created";

    @Bean TopicExchange ratingExchange() { return new TopicExchange(EXCHANGE); }

    @Bean Queue sosEvaluationQueue() { return new Queue(QUEUE, true); }

    @Bean Binding sosEvaluationBinding() {
        return BindingBuilder.bind(sosEvaluationQueue()).to(ratingExchange()).with(ROUTING_KEY);
    }

    @Bean MessageConverter jsonConverter() {
        Jackson2JsonMessageConverter c = new Jackson2JsonMessageConverter();
        // Le message porte le nom de la classe de rating-service (tn.esprit...).
        // On demande à Spring d'utiliser plutôt le type du paramètre du listener.
        c.setAlwaysConvertToInferredType(true);
        return c;
    }
}
