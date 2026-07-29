package com.example.pcbfault.service;

import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.AllMiniLmL6V2QuantizedEmbeddingModel;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AiEmbeddingService {

    // This loads the ONNX model completely offline on startup!
    private final EmbeddingModel embeddingModel = new AllMiniLmL6V2QuantizedEmbeddingModel();

    public float[] generateEmbedding(String text) {
        Embedding embedding = embeddingModel.embed(text).content();
        return embedding.vector();
    }
    
    public String vectorToJson(float[] vector) {
        if (vector == null) return "[]";
        List<Float> list = new java.util.ArrayList<>();
        for (float v : vector) { list.add(v); }
        return list.toString();
    }
    
    public float[] jsonToVector(String json) {
        if (json == null || json.length() < 2) return new float[0];
        String cleaned = json.substring(1, json.length() - 1);
        String[] parts = cleaned.split(",");
        float[] vector = new float[parts.length];
        for (int i = 0; i < parts.length; i++) {
            vector[i] = Float.parseFloat(parts[i].trim());
        }
        return vector;
    }
}
