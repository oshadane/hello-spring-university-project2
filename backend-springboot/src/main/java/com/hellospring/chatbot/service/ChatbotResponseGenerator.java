package com.hellospring.chatbot.service;

import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ChatbotResponseGenerator {

    private static final List<String> PRODUCT_TERMS = List.of(
            "product", "products", "price", "size", "sizes", "color", "colors",
            "availability", "available", "dress", "dresses", "shirt", "shirts",
            "jewellery", "jewelry", "fashion", "item", "items", "sku");

    private final ProductContextService productContextService;

    public String generateReply(String userMessage) {
        String normalizedMessage = userMessage.toLowerCase(Locale.ROOT);

        if (containsAny(normalizedMessage, PRODUCT_TERMS)) {
            String context = productContextService.buildProductContext(userMessage);
            if (ProductContextService.NO_PRODUCT_CONTEXT.equals(context)) {
                return context;
            }
            return "Here is the public product information I found:" + System.lineSeparator() + context;
        }

        if (containsAny(normalizedMessage, List.of("appointment", "appointments", "book", "booking"))) {
            return "Customers can book a store appointment through the Hello Spring appointment feature.";
        }

        if (containsAny(normalizedMessage, List.of("shop status", "open", "opened", "closed", "closing"))) {
            return "You can check the current Hello Spring shop status and opening details at /api/shop/status.";
        }

        if (containsAny(normalizedMessage, List.of("payment", "payments", "order", "orders", "cart", "checkout"))) {
            return "Order and payment support is not available yet.";
        }

        if (containsAny(normalizedMessage, List.of("medical", "legal", "financial advice", "investment"))) {
            return "I cannot provide medical, legal, or financial advice, but I can help with Hello Spring shopping support.";
        }

        if (containsWord(normalizedMessage, "hello")
                || containsWord(normalizedMessage, "hi")
                || containsWord(normalizedMessage, "hey")) {
            return "Hello! I am the Hello Spring shopping assistant. How can I help you today?";
        }

        return "I can help you with Hello Spring products, sizes, colors, availability, "
                + "store appointments, and general shopping support.";
    }

    private boolean containsAny(String message, List<String> terms) {
        return terms.stream().anyMatch(message::contains);
    }

    private boolean containsWord(String message, String word) {
        return List.of(message.split("[^a-z0-9-]+")).contains(word);
    }
}
