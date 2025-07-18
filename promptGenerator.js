export class PromptGenerator {
    constructor() {
        this.models = {
            simple: { maxTokens: 500, complexity: 'low' },
            moderate: { maxTokens: 1000, complexity: 'medium' },
            complex: { maxTokens: 2000, complexity: 'high' },
            maximal: { maxTokens: 4000, complexity: 'extreme' }
        };
    }

    async generateFromMetadata(metadata, complexity) {
        const model = this.models[complexity];
        const prompts = [];

        // Generate different types of prompts
        prompts.push(
            await this.generateStructurePrompt(metadata),
            await this.generateFeaturePrompt(metadata),
            await this.generateIntegrationPrompt(metadata),
            await this.generateVisualizationPrompt(metadata)
        );

        return prompts.filter(p => p !== null);
    }

    async generateStructurePrompt(metadata) {
        const prompt = {
            type: 'structure',
            text: `Create a hierarchical ${metadata.category} browser that organizes ${metadata.recordCount} records by ${Object.keys(metadata.patterns.frequency).slice(0, 3).join(', ')} with real-time filtering and advanced search capabilities.`,
            confidence: 85,
            tags: ['structure', 'hierarchy', 'filtering']
        };

        return prompt;
    }

    async generateFeaturePrompt(metadata) {
        const prompt = {
            type: 'feature',
            text: `Build an interactive ${metadata.category} dashboard featuring: ${this.extractKeyFeatures(metadata)}. Include AI-powered recommendations and collaborative features.`,
            confidence: 92,
            tags: ['interactive', 'ai-powered', 'collaborative']
        };

        return prompt;
    }

    async generateIntegrationPrompt(metadata) {
        const prompt = {
            type: 'integration',
            text: `Develop a unified ${metadata.category} management system that integrates with existing workflows, supports bulk operations, and provides comprehensive analytics.`,
            confidence: 78,
            tags: ['integration', 'management', 'analytics']
        };

        return prompt;
    }

    async generateVisualizationPrompt(metadata) {
        const prompt = {
            type: 'visualization',
            text: `Design a data visualization platform for ${metadata.category} that transforms ${metadata.recordCount} records into meaningful insights using charts, graphs, and interactive elements.`,
            confidence: 88,
            tags: ['visualization', 'insights', 'charts']
        };

        return prompt;
    }

    extractKeyFeatures(metadata) {
        const features = [];
        
        if (metadata.recordCount > 1000) features.push('big data handling');
        if (metadata.complexity > 0.7) features.push('complex relationships');
        if (Object.keys(metadata.patterns.frequency).length > 10) features.push('multi-dimensional analysis');
        
        return features.join(', ') || 'basic functionality';
    }

    async regenerate(metadata, complexity, previousPrompts) {
        const newPrompts = await this.generateFromMetadata(metadata, complexity);
        
        // Ensure variation from previous prompts
        return newPrompts.map((prompt, index) => {
            if (index < previousPrompts.length) {
                prompt.text = this.addVariation(prompt.text, previousPrompts[index].text);
                prompt.confidence = Math.max(0, prompt.confidence - 5);
            }
            return prompt;
        });
    }

    addVariation(newText, oldText) {
        const variations = [
            'enhanced', 'optimized', 'streamlined', 'revolutionary',
            'next-generation', 'cutting-edge', 'state-of-the-art'
        ];
        
        const randomVariation = variations[Math.floor(Math.random() * variations.length)];
        return newText.replace(/\b(create|build|develop|design)\b/, `$1 ${randomVariation}`);
    }
}

