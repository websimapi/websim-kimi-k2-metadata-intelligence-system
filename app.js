import { MetadataProcessor } from './metadataProcessor.js';
import { PromptGenerator } from './promptGenerator.js';
import { WebExperienceGenerator } from './webExperienceGenerator.js';

class K2IntelligenceSystem {
    constructor() {
        this.metadataProcessor = new MetadataProcessor();
        this.promptGenerator = new PromptGenerator();
        this.webGenerator = new WebExperienceGenerator();
        
        this.currentMetadata = null;
        this.currentPrompts = [];
        this.currentWebExperience = null;
        
        this.initializeUI();
    }

    initializeUI() {
        this.bindEvents();
        this.updateStatusIndicators();
    }

    bindEvents() {
        const categorySelect = document.getElementById('category-select');
        const recordLimit = document.getElementById('record-limit');
        const limitValue = document.getElementById('limit-value');
        const generateBtn = document.getElementById('generate-btn');
        const regeneratePrompt = document.getElementById('regenerate-prompt');
        const generateWeb = document.getElementById('generate-web');

        recordLimit.addEventListener('input', (e) => {
            limitValue.textContent = e.target.value;
        });

        generateBtn.addEventListener('click', () => this.generateIntelligence());
        regeneratePrompt.addEventListener('click', () => this.regeneratePrompt());
        generateWeb.addEventListener('click', () => this.generateWebExperience());
    }

    async generateIntelligence() {
        const category = document.getElementById('category-select').value;
        const limit = parseInt(document.getElementById('record-limit').value);
        const complexity = document.getElementById('complexity-select').value;

        this.setLoading(true);
        
        try {
            // Fetch and process metadata
            this.currentMetadata = await this.metadataProcessor.fetchMetadata(category, limit);
            this.displayMetadata(this.currentMetadata);

            // Generate initial prompts
            this.currentPrompts = await this.promptGenerator.generateFromMetadata(
                this.currentMetadata,
                complexity
            );
            this.displayPrompts(this.currentPrompts);

            // Enable next steps
            document.getElementById('regenerate-prompt').disabled = false;
            document.getElementById('generate-web').disabled = false;

        } catch (error) {
            console.error('Generation failed:', error);
            this.displayError(error.message);
        } finally {
            this.setLoading(false);
        }
    }

    async regeneratePrompt() {
        const complexity = document.getElementById('complexity-select').value;
        
        this.setLoading(true);
        try {
            this.currentPrompts = await this.promptGenerator.regenerate(
                this.currentMetadata,
                complexity,
                this.currentPrompts
            );
            this.displayPrompts(this.currentPrompts);
        } catch (error) {
            console.error('Regeneration failed:', error);
        } finally {
            this.setLoading(false);
        }
    }

    async generateWebExperience() {
        const selectedPrompt = this.currentPrompts[0]; // Use first prompt or selected
        
        this.setLoading(true);
        try {
            this.currentWebExperience = await this.webGenerator.create(
                selectedPrompt,
                this.currentMetadata
            );
            this.displayWebExperience(this.currentWebExperience);
        } catch (error) {
            console.error('Web generation failed:', error);
        } finally {
            this.setLoading(false);
        }
    }

    displayMetadata(metadata) {
        const container = document.getElementById('metadata-display');
        container.innerHTML = `
            <div class="metadata-stats">
                <div class="stat-card">
                    <h4>Total Records</h4>
                    <span class="stat-value">${metadata.recordCount}</span>
                </div>
                <div class="stat-card">
                    <h4>Categories Analyzed</h4>
                    <span class="stat-value">${metadata.categories?.length || 0}</span>
                </div>
                <div class="stat-card">
                    <h4>Complexity Score</h4>
                    <span class="stat-value">${metadata.complexity.toFixed(2)}</span>
                </div>
            </div>
            <div class="metadata-tree">
                ${this.renderMetadataTree(metadata.structure)}
            </div>
        `;
    }

    displayPrompts(prompts) {
        const container = document.getElementById('prompt-display');
        container.innerHTML = prompts.map((prompt, index) => `
            <div class="prompt-card ${index === 0 ? 'selected' : ''}" data-index="${index}">
                <div class="prompt-header">
                    <span class="prompt-number">#${index + 1}</span>
                    <span class="prompt-score">${prompt.confidence}%</span>
                </div>
                <div class="prompt-text">${prompt.text}</div>
                <div class="prompt-tags">
                    ${prompt.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
        `).join('');
    }

    displayWebExperience(experience) {
        const container = document.getElementById('webgen-display');
        container.innerHTML = `
            <div class="experience-preview">
                <div class="preview-frame">
                    ${experience.preview || '<div class="no-preview">Live preview unavailable</div>'}
                </div>
                <div class="experience-details">
                    <h4>${experience.title}</h4>
                    <p>${experience.description}</p>
                    <div class="tech-stack">
                        ${experience.techStack.map(tech => `<span class="tech-badge">${tech}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderMetadataTree(node, level = 0) {
        if (!node) return '';
        
        return `
            <div class="tree-node" style="margin-left: ${level * 20}px">
                <span class="node-key">${node.key}</span>
                <span class="node-type">${node.type}</span>
                ${node.children ? node.children.map(child => this.renderMetadataTree(child, level + 1)).join('') : ''}
            </div>
        `;
    }

    setLoading(isLoading) {
        const btn = document.getElementById('generate-btn');
        const spinner = btn.querySelector('.loading-spinner');
        const text = btn.querySelector('.btn-text');
        
        if (isLoading) {
            spinner.style.display = 'block';
            text.textContent = 'Processing...';
            btn.disabled = true;
        } else {
            spinner.style.display = 'none';
            text.textContent = 'Generate Intelligence';
            btn.disabled = false;
        }
    }

    updateStatusIndicators() {
        const status = document.getElementById('ai-status');
        const statusText = status.querySelector('.status-text');
        statusText.textContent = 'K2 Active';
    }

    displayError(message) {
        console.error(message);
    }
}

// Initialize the system
document.addEventListener('DOMContentLoaded', () => {
    new K2IntelligenceSystem();
});

