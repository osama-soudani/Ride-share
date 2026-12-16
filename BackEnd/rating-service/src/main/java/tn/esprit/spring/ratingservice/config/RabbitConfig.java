package tn.esprit.spring.ratingservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {
    public static final String EXCHANGE = "rating.exchange";
    public static final String QUEUE = "rating.evaluation.created";
    public static final String ROUTING_KEY = "evaluation.created";

    @Bean
    TopicExchange ratingExchange() { return new TopicExchange(EXCHANGE); }
    @Bean
    Queue evaluationQueue() { return new Queue(QUEUE, true); }
    @Bean
    Binding binding() {
        return BindingBuilder.bind(evaluationQueue()).to(ratingExchange()).with(ROUTING_KEY);
    }
    @Bean
    MessageConverter jsonConverter() { return new Jackson2JsonMessageConverter(); }
}