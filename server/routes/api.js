const express = require('express');
const axios = require('axios');
const Snippet = require('../models/Snippet');
const { cosineSimilarity } = require('../utils/similarity');
const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Helper to get embedding from Python service
async function getEmbedding(text) {
    try {
        const response = await axios.post(`${ML_SERVICE_URL}/embed`, {
            text: text
        });
        return response.data.embedding;
    } catch (error) {
        console.error('Error fetching embedding:', error.message);
        throw new Error('Failed to generate embedding');
    }
}

// @route   POST /api/upload
// @desc    Upload code snippet
router.post('/upload', async (req, res) => {
    try {
        const { title, language, code } = req.body;

        if (!code) {
            return res.status(400).json({ msg: 'Code is required' });
        }

        // 1. Generate Embedding
        const embedding = await getEmbedding(code);

        // 2. Save to DB
        const newSnippet = new Snippet({
            title,
            language,
            code,
            embedding
        });

        const savedSnippet = await newSnippet.save();
        res.json(savedSnippet);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/search
// @desc    Search code by natural language
router.post('/search', async (req, res) => {
    try {
        const { query, k = 5 } = req.body;

        if (!query) {
            return res.status(400).json({ msg: 'Query is required' });
        }

        // 1. Generate Query Embedding
        const queryEmbedding = await getEmbedding(query);

        // 2. Fetch all snippets (EFFICIENT NOTE: ideally use Vector Search index, but for MVP/Free we do manual)
        // Optimization: In real prod, use Atlas Vector Search $vectorSearch or GridFS + Annoy
        const snippets = await Snippet.find({});

        // 3. Calculate Similarity and Rank
        const results = snippets.map(snippet => {
            const score = cosineSimilarity(queryEmbedding, snippet.embedding);
            // Return plain object with score
            return {
                ...snippet.toObject(),
                score: score
            };
        });

        // 4. Sort by score (descending) and take Top K
        results.sort((a, b) => b.score - a.score);
        const topK = results.slice(0, parseInt(k));

        res.json(topK);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
