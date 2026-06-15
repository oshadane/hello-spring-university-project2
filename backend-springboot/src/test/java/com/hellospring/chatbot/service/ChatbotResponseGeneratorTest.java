package com.hellospring.chatbot.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ChatbotResponseGeneratorTest {

    @Mock
    private ProductContextService productContextService;

    private ChatbotResponseGenerator generator;

    @BeforeEach
    void setUp() {
        generator = new ChatbotResponseGenerator(productContextService);
    }

    @Test
    void productQuestionUsesPublicProductContext() {
        when(productContextService.buildProductContext("Do you have dresses?"))
                .thenReturn("Product context:\n- Floral Dress, base price: 4500.00");

        String reply = generator.generateReply("Do you have dresses?");

        assertThat(reply).contains("public product information").contains("Floral Dress");
    }

    @Test
    void productQuestionDoesNotInventDetailsWhenContextIsMissing() {
        when(productContextService.buildProductContext("Is the red dress available?"))
                .thenReturn(ProductContextService.NO_PRODUCT_CONTEXT);

        assertThat(generator.generateReply("Is the red dress available?"))
                .isEqualTo(ProductContextService.NO_PRODUCT_CONTEXT);
    }

    @Test
    void appointmentQuestionUsesAppointmentGuidance() {
        assertThat(generator.generateReply("Can I book an appointment?"))
                .contains("appointment feature");
    }

    @Test
    void shopStatusQuestionPointsToPublicStatusEndpoint() {
        assertThat(generator.generateReply("Is the shop open?"))
                .contains("/api/shop/status");
    }

    @Test
    void orderQuestionExplainsUnsupportedFeature() {
        assertThat(generator.generateReply("Where is my order?"))
                .isEqualTo("Order and payment support is not available yet.");
    }

    @Test
    void greetingReturnsFriendlyAssistantIntroduction() {
        assertThat(generator.generateReply("Hello"))
                .contains("Hello Spring shopping assistant");
    }

    @Test
    void unrelatedQuestionUsesSafeFallback() {
        assertThat(generator.generateReply("Tell me something"))
                .contains("general shopping support");
    }
}
