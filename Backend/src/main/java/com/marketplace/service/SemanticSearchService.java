package com.marketplace.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketplace.entity.Product;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.LinkedHashSet;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class SemanticSearchService {

    private static final Logger log = LoggerFactory.getLogger(SemanticSearchService.class);
    private static final int MAX_RESULTS = 100;
    private static final String GEMINI_GENERATE_PATH =
            "/v1beta/models/{model}:generateContent";

    private final ObjectMapper objectMapper;
    private final EntityManager entityManager;
    private final String apiKey;
    private final String preferredModel;
    private final String fallbackModels;

    public SemanticSearchService(
            ObjectMapper objectMapper,
            EntityManager entityManager,
            @Value("${gemini.api-key:}") String apiKey,
            @Value("${gemini.model:}") String preferredModel,
            @Value("${gemini.fallback-models:gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash,gemini-2.0-flash-lite}") String fallbackModels) {
        this.objectMapper = objectMapper;
        this.entityManager = entityManager;
        this.apiKey = apiKey;
        this.preferredModel = preferredModel;
        this.fallbackModels = fallbackModels;
    }

    public List<Product> search(String userQuery, Long categoryId) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("Gemini API key is not configured; using SQL search fallback");
            return List.of();
        }

        try {
            String response = generateContent(userQuery, categoryId);
            return executeValidatedQuery(parseSql(response), categoryId);
        } catch (RuntimeException ex) {
            log.warn("Gemini query search failed; using SQL search fallback: {}", ex.getMessage());
            return List.of();
        }
    }

    private String generateContent(String userQuery, Long categoryId) {
        String systemPrompt = """
                You convert a marketplace product search into one safe MySQL SELECT query.
                The only table allowed is products, aliased as p. Its columns are:
                id BIGINT, title VARCHAR, description TEXT, price DECIMAL,
                product_condition VARCHAR, status VARCHAR, category_id BIGINT,
                created_at DATETIME.
                Return JSON only in this exact shape:
                {"sql":"SELECT p.* FROM products p WHERE ... ORDER BY p.created_at DESC"}
                Use only SELECT, WHERE, AND, OR, parentheses, comparisons, LIKE,
                LOWER, ORDER BY, ASC, DESC. Do not use joins, subqueries, comments,
                semicolons, writes, or any table other than products.
                Always include p.status = 'AVAILABLE'. Return products matching the
                user's intent. For price requests, compare p.price numerically.
                Do not add a LIMIT; the server applies the result limit.
                """;
        String userPrompt = """
                User search: %s
                %s
                """.formatted(userQuery, categoryId == null
                ? ""
                : "The selected category_id must also equal " + categoryId + ".");

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of(
                        "parts", List.of(Map.of("text", systemPrompt))),
                "contents", List.of(Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("text", userPrompt)))),
                "generationConfig", Map.of(
                        "temperature", 0,
                        "maxOutputTokens", 256,
                        "responseMimeType", "application/json"));

        RestClient restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .requestFactory(jdkRequestFactory())
                .build();

        for (String model : modelCandidates(restClient)) {
            try {
                String response = restClient.post()
                        .uri(GEMINI_GENERATE_PATH + "?key={apiKey}", model, apiKey)
                        .header("Content-Type", "application/json")
                        .body(body)
                        .retrieve()
                        .body(String.class);
                String text = extractResponseText(response);
                log.debug("Gemini natural-language search succeeded with model {}", model);
                return text;
            } catch (RestClientResponseException ex) {
                log.warn("Gemini model {} failed (HTTP {}); trying fallback model",
                        model, ex.getStatusCode().value());
            } catch (RuntimeException ex) {
                log.warn("Gemini model {} failed ({}); trying fallback model",
                        model, ex.getMessage());
            }
        }
        throw new IllegalStateException("All configured Gemini models failed");
    }

    private List<String> modelCandidates(RestClient restClient) {
        Set<String> models = new LinkedHashSet<>();
        if (preferredModel != null && !preferredModel.isBlank()) {
            models.add(preferredModel.trim());
        }

        try {
            String response = restClient.get()
                    .uri("/v1beta/models?key={apiKey}", apiKey)
                    .retrieve()
                    .body(String.class);
            JsonNode root = objectMapper.readTree(response);
            List<JsonNode> availableModels = new ArrayList<>();
            if (root != null && root.isObject()) {
                root.path("models").forEach(modelNode -> {
                    if (supportsGenerateContent(modelNode)) {
                        availableModels.add(modelNode);
                    }
                });
            }

            availableModels.sort(Comparator.comparing(
                    node -> modelPreference(node.path("name").textValue()),
                    Comparator.naturalOrder()));
            for (JsonNode modelNode : availableModels) {
                String name = modelNode.path("name").textValue();
                if (name.startsWith("models/")) {
                    name = name.substring("models/".length());
                }
                if (name.startsWith("gemini-")) {
                    models.add(name);
                }
            }
        } catch (RuntimeException | JsonProcessingException ex) {
            log.warn("Could not discover Gemini models; using configured fallback list: {}", ex.getMessage());
        }

        if (fallbackModels != null) {
            for (String model : fallbackModels.split(",")) {
                if (model != null && !model.isBlank()) {
                    models.add(model.trim());
                }
            }
        }
        return List.copyOf(models);
    }

    private boolean supportsGenerateContent(JsonNode modelNode) {
        String name = modelNode.path("name").textValue();
        if (!isTextGenerationModel(name)) {
            return false;
        }
        JsonNode methods = modelNode.path("supportedGenerationMethods");
        if (!methods.isArray()) {
            return false;
        }
        for (JsonNode method : methods) {
            if ("generateContent".equals(method.textValue())) {
                return true;
            }
        }
        return false;
    }

    private boolean isTextGenerationModel(String name) {
        if (name == null || !name.contains("gemini")) {
            return false;
        }
        String lower = name.toLowerCase();
        return !lower.contains("image")
                && !lower.contains("tts")
                && !lower.contains("transcribe")
                && !lower.contains("computer")
                && !lower.contains("robotics")
                && !lower.contains("research")
                && !lower.contains("nano");
    }

    private JdkClientHttpRequestFactory jdkRequestFactory() {
        JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory();
        factory.setReadTimeout(Duration.ofSeconds(12));
        return factory;
    }

    private int modelPreference(String name) {
        if (name.contains("gemini-3.5-flash-lite")) return 10;
        if (name.contains("gemini-3.5-flash")) return 20;
        if (name.contains("gemini-3.1-flash-lite")) return 30;
        if (name.contains("flash-lite-latest")) return 40;
        if (name.contains("flash-latest")) return 50;
        if (name.contains("gemini-2.5-flash-lite")) return 60;
        if (name.contains("gemini-2.5-flash")) return 70;
        if (name.contains("gemini-2.0-flash-lite")) return 80;
        if (name.contains("gemini-2.0-flash")) return 90;
        if (name.contains("gemini-1.5-flash")) return 100;
        if (name.contains("gemini")) return 110;
        return 120;
    }

    private String extractResponseText(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode text = root.at("/candidates/0/content/parts/0/text");
            if (!text.isTextual()) {
                throw new IllegalArgumentException("Gemini returned no response text");
            }
            return text.textValue();
        } catch (JsonProcessingException ex) {
            throw new IllegalArgumentException("Gemini returned invalid JSON", ex);
        }
    }

    private String parseSql(String response) {
        try {
            String json = response.trim();
            if (json.startsWith("```")) {
                int firstBrace = json.indexOf('{');
                int lastBrace = json.lastIndexOf('}');
                if (firstBrace >= 0 && lastBrace > firstBrace) {
                    json = json.substring(firstBrace, lastBrace + 1);
                }
            }
            JsonNode root = objectMapper.readTree(json);
            JsonNode sql = root.get("sql");
            if (sql == null || !sql.isTextual()) {
                throw new IllegalArgumentException("Gemini response did not contain SQL");
            }
            return sql.textValue();
        } catch (JsonProcessingException ex) {
            throw new IllegalArgumentException("Gemini returned invalid JSON", ex);
        }
    }

    private List<Product> executeValidatedQuery(String sql, Long categoryId) {
        String normalized = sql == null ? "" : sql.trim();
        String upper = normalized.toUpperCase();
        if (!upper.startsWith("SELECT P.* FROM PRODUCTS P")
                || normalized.contains(";")
                || normalized.contains("--")
                || normalized.contains("/*")
                || normalized.contains("*/")
                || !upper.contains("P.STATUS = 'AVAILABLE'")
                || upper.matches(".*\\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE|JOIN|UNION|INTO)\\b.*")
                || !upper.matches("SELECT P\\.\\* FROM PRODUCTS P WHERE .+")) {
            throw new IllegalArgumentException("Gemini returned a disallowed SQL query");
        }

        int orderIndex = upper.indexOf(" ORDER BY ");
        String querySql = categoryId == null
                ? normalized
                : (orderIndex >= 0
                ? normalized.substring(0, orderIndex) + " AND p.category_id = :categoryId"
                    + normalized.substring(orderIndex)
                : normalized + " AND p.category_id = :categoryId");

        Query query = entityManager.createNativeQuery(querySql, Product.class)
                .setMaxResults(MAX_RESULTS);
        if (categoryId != null) {
            query.setParameter("categoryId", categoryId);
        }
        List<?> rawResults = query.getResultList();
        return rawResults.stream().map(Product.class::cast).toList();
    }
}
