export class MetadataProcessor {
    constructor() {
        this.cache = new Map();
        this.endpoints = {
            websim: '/api/v1/feed/trending',
            code: '/api/v1/search/assets',
            design: '/api/v1/search/assets',
            api: '/api/v1/projects'
        };
    }

    async fetchMetadata(category, limit) {
        const cacheKey = `${category}_${limit}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        const metadata = await this.fetchFromEndpoint(category, limit);
        const processed = this.processMetadata(metadata, category);
        
        this.cache.set(cacheKey, processed);
        return processed;
    }

    async fetchFromEndpoint(category, limit) {
        const endpoint = this.endpoints[category];
        const params = new URLSearchParams({
            limit: Math.min(limit, 100),
            offset: 0
        });

        if (category === 'websim') {
            const response = await fetch(`/api/v1${endpoint}?${params}`);
            const data = await response.json();
            return data.feed?.data || [];
        }

        if (category === 'code' || category === 'design') {
            const mimeType = category === 'code' ? 'application/javascript' : 'image';
            params.append('mime_type_prefix', mimeType);
            params.append('q', category);
            
            const response = await fetch(`/api/v1${endpoint}?${params}`);
            const data = await response.json();
            return data.data || [];
        }

        if (category === 'api') {
            const response = await fetch(`/api/v1${endpoint}?${params}`);
            const data = await response.json();
            return data.projects?.data || [];
        }

        return [];
    }

    processMetadata(rawData, category) {
        const structure = this.buildStructure(rawData, category);
        const patterns = this.extractPatterns(rawData);
        const complexity = this.calculateComplexity(rawData);

        return {
            recordCount: rawData.length,
            category,
            structure,
            patterns,
            complexity,
            rawData,
            timestamp: Date.now()
        };
    }

    buildStructure(data, category) {
        const structure = {
            key: category,
            type: 'category',
            children: []
        };

        if (category === 'websim') {
            structure.children = data.map(item => ({
                key: item.project?.title || 'Untitled',
                type: 'project',
                children: [
                    { key: 'views', type: 'metric', value: item.views },
                    { key: 'likes', type: 'metric', value: item.likes },
                    { key: 'comments', type: 'metric', value: item.comments }
                ]
            }));
        }

        if (category === 'api') {
            structure.children = data.map(item => ({
                key: item.project?.title || 'API Endpoint',
                type: 'endpoint',
                children: [
                    { key: 'visibility', type: 'property', value: item.project?.visibility },
                    { key: 'created_at', type: 'timestamp', value: item.project?.created_at }
                ]
            }));
        }

        return structure;
    }

    extractPatterns(data) {
        const patterns = {
            frequency: {},
            correlations: [],
            anomalies: []
        };

        // Simple pattern extraction
        data.forEach(item => {
            const keys = Object.keys(item);
            keys.forEach(key => {
                patterns.frequency[key] = (patterns.frequency[key] || 0) + 1;
            });
        });

        return patterns;
    }

    calculateComplexity(data) {
        if (!data.length) return 0;

        const depth = Math.log(data.length) / Math.log(10);
        const variety = Object.keys(data[0] || {}).length;
        
        return Math.min((depth * variety) / 10, 1);
    }
}

