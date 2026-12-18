package tn.esprit.autoloc.chatservice.messaging;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE    = "ride.events";
    public static final String QUEUE       = "chat.ride.events";
    public static final String ROUTING_KEY = "ride.#";   // listens to all ride.* events

    @Bean
    public TopicExchange rideEventsExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue chatRideEventsQueue() {
        return new Queue(QUEUE, true);  // durable — survives broker restart
    }

    @Bean
    public Binding chatQueueBinding(Queue chatRideEventsQueue, TopicExchange rideEventsExchange) {
        return BindingBuilder.bind(chatRideEventsQueue).to(rideEventsExchange).with(ROUTING_KEY);
    }

    @Bean
    public Jackson2JsonMessageConverter messageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory cf,
                                         Jackson2JsonMessageConverter converter) {
        RabbitTemplate rt = new RabbitTemplate(cf);
        rt.setMessageConverter(converter);
        return rt;
    }
}
