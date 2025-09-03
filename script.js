class JSONTranslator {
    constructor() {
        this.jsonData = null;
        this.targetLanguages = [];
        this.translationResults = {};
        this.currentTranslations = new Map();
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabs();
    }

    setupEventListeners() {
        const fileInput = document.getElementById('json-file');
        const jsonText = document.getElementById('json-text');
        const languagesInput = document.getElementById('languages');
        const translateBtn = document.getElementById('translate-btn');

        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        jsonText.addEventListener('input', (e) => this.handleTextInput(e));
        languagesInput.addEventListener('input', (e) => this.handleLanguagesInput(e));
        translateBtn.addEventListener('click', () => this.startTranslation());
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;
                
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(`${tabName}-tab`).classList.add('active');
                
                this.validateInput();
            });
        });
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        const fileInfo = document.getElementById('file-info');
        
        if (!file) {
            fileInfo.style.display = 'none';
            this.jsonData = null;
            this.validateInput();
            return;
        }

        if (!file.name.toLowerCase().endsWith('.json')) {
            this.showError('Please select a valid JSON file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                this.jsonData = JSON.parse(e.target.result);
                fileInfo.innerHTML = `
                    <strong>File loaded:</strong> ${file.name}<br>
                    <strong>Size:</strong> ${(file.size / 1024).toFixed(2)} KB<br>
                    <strong>Keys found:</strong> ${this.countTranslatableValues(this.jsonData)}
                `;
                fileInfo.style.display = 'block';
                this.validateInput();
            } catch (error) {
                this.showError('Invalid JSON file. Please check the file format.');
                this.jsonData = null;
                fileInfo.style.display = 'none';
            }
        };
        reader.readAsText(file);
    }

    handleTextInput(e) {
        const text = e.target.value.trim();
        
        if (!text) {
            this.jsonData = null;
            this.validateInput();
            return;
        }

        try {
            this.jsonData = JSON.parse(text);
            this.validateInput();
        } catch (error) {
            this.jsonData = null;
            this.validateInput();
        }
    }

    handleLanguagesInput(e) {
        const languages = e.target.value.trim();
        
        if (!languages) {
            this.targetLanguages = [];
        } else {
            this.targetLanguages = languages
                .split(',')
                .map(lang => lang.trim().toLowerCase())
                .filter(lang => lang.length >= 2 && lang.length <= 3);
        }
        
        this.validateInput();
    }

    validateInput() {
        const translateBtn = document.getElementById('translate-btn');
        const isValid = this.jsonData !== null && this.targetLanguages.length > 0;
        
        translateBtn.disabled = !isValid;
    }

    countTranslatableValues(obj, count = 0) {
        if (typeof obj === 'string') {
            return count + 1;
        }
        
        if (Array.isArray(obj)) {
            for (const item of obj) {
                count = this.countTranslatableValues(item, count);
            }
        } else if (typeof obj === 'object' && obj !== null) {
            for (const value of Object.values(obj)) {
                count = this.countTranslatableValues(value, count);
            }
        }
        
        return count;
    }

    extractTranslatableStrings(obj, strings = []) {
        if (typeof obj === 'string' && obj.trim()) {
            strings.push(obj);
        } else if (Array.isArray(obj)) {
            for (const item of obj) {
                this.extractTranslatableStrings(item, strings);
            }
        } else if (typeof obj === 'object' && obj !== null) {
            for (const value of Object.values(obj)) {
                this.extractTranslatableStrings(value, strings);
            }
        }
        
        return strings;
    }

    replaceStringsInObject(obj, stringMap) {
        if (typeof obj === 'string') {
            return stringMap.has(obj) ? stringMap.get(obj) : obj;
        }
        
        if (Array.isArray(obj)) {
            return obj.map(item => this.replaceStringsInObject(item, stringMap));
        }
        
        if (typeof obj === 'object' && obj !== null) {
            const result = {};
            for (const [key, value] of Object.entries(obj)) {
                result[key] = this.replaceStringsInObject(value, stringMap);
            }
            return result;
        }
        
        return obj;
    }

    async startTranslation() {
        this.clearResults();
        this.setupLanguageItems();
        
        const strings = this.extractTranslatableStrings(this.jsonData);
        const uniqueStrings = [...new Set(strings)];
        
        this.showSuccess(`Found ${uniqueStrings.length} unique strings to translate`);
        
        const batchSize = 50;
        
        // Process all languages in parallel
        const translationPromises = this.targetLanguages.map(language => 
            this.translateToLanguage(language, uniqueStrings, batchSize)
        );
        
        await Promise.all(translationPromises);
    }

    async translateToLanguage(targetLang, strings, batchSize) {
        const languageItem = this.getLanguageItem(targetLang);
        let translatedCount = 0;
        const translationMap = new Map();
        
        // Update status to show translation started
        this.updateLanguageProgress(languageItem, 0, strings.length, 'started');
        
        for (let i = 0; i < strings.length; i += batchSize) {
            const batch = strings.slice(i, i + batchSize);
            
            try {
                const translations = await this.translateBatch(batch, targetLang);
                
                for (let j = 0; j < batch.length; j++) {
                    translationMap.set(batch[j], translations[j] || batch[j]);
                }
                
                translatedCount += batch.length;
                this.updateLanguageProgress(languageItem, translatedCount, strings.length, 'translating');
                
                await this.delay(100);
                
            } catch (error) {
                console.error(`Error translating batch for ${targetLang}:`, error);
                
                for (const str of batch) {
                    translationMap.set(str, str);
                }
                translatedCount += batch.length;
                this.updateLanguageProgress(languageItem, translatedCount, strings.length, 'translating');
            }
        }
        
        const translatedJSON = this.replaceStringsInObject(this.jsonData, translationMap);
        this.translationResults[targetLang] = translatedJSON;
        
        this.completeLanguageTranslation(languageItem, targetLang, translatedJSON);
    }

    async translateBatch(texts, targetLang) {
        const API_URL = 'https://translate.googleapis.com/translate_a/single';
        
        const promises = texts.map(async (text) => {
            const url = `${API_URL}?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data && data[0] && data[0][0] && data[0][0][0]) {
                    return data[0][0][0];
                }
                
                return text;
                
            } catch (error) {
                console.error(`Translation error for "${text}":`, error);
                return text;
            }
        });
        
        return Promise.all(promises);
    }

    setupLanguageItems() {
        const outputSection = document.getElementById('output-section');
        const container = document.getElementById('results-container');
        
        container.innerHTML = '';
        
        // Create items for all target languages immediately
        this.targetLanguages.forEach(language => {
            const item = this.createLanguageItem(language);
            container.appendChild(item);
        });
        
        outputSection.style.display = 'block';
    }

    createLanguageItem(language) {
        const item = document.createElement('div');
        item.className = 'language-item';
        item.dataset.language = language;
        
        item.innerHTML = `
            <div class="language-header">
                <h3>Translating to ${language.toUpperCase()}</h3>
                <div class="language-actions" style="display: none;">
                    <button class="copy-btn" data-lang="${language}">Copy JSON</button>
                    <button class="download-btn" data-lang="${language}">Download JSON</button>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
            <div class="progress-text">Waiting to start...</div>
        `;
        
        return item;
    }

    getLanguageItem(language) {
        return document.querySelector(`[data-language="${language}"]`);
    }

    updateLanguageProgress(languageItem, completed, total, status) {
        const progressFill = languageItem.querySelector('.progress-fill');
        const progressText = languageItem.querySelector('.progress-text');
        
        const percentage = (completed / total) * 100;
        progressFill.style.width = `${percentage}%`;
        
        if (status === 'started') {
            progressText.textContent = 'Starting translation...';
        } else {
            progressText.textContent = `${completed} / ${total} strings translated`;
        }
    }

    completeLanguageTranslation(languageItem, language, translatedJSON) {
        const progressFill = languageItem.querySelector('.progress-fill');
        const progressText = languageItem.querySelector('.progress-text');
        const languageActions = languageItem.querySelector('.language-actions');
        const languageHeader = languageItem.querySelector('.language-header h3');
        
        // Update visual state to completed
        languageItem.classList.add('completed');
        progressFill.classList.add('completed');
        progressText.textContent = 'Translation completed!';
        languageHeader.textContent = `Translated JSON (${language.toUpperCase()})`;
        
        // Show action buttons
        languageActions.style.display = 'flex';
        
        // Add result preview
        const existingPreview = languageItem.querySelector('.result-preview');
        if (!existingPreview) {
            const jsonString = JSON.stringify(translatedJSON, null, 2);
            const preview = jsonString.length > 500 ? 
                jsonString.substring(0, 500) + '...\n\n(truncated for preview)' : 
                jsonString;
            
            const previewDiv = document.createElement('div');
            previewDiv.className = 'result-preview';
            previewDiv.textContent = preview;
            
            languageItem.appendChild(previewDiv);
        }
        
        // Setup action button events
        const copyBtn = languageItem.querySelector('.copy-btn');
        const downloadBtn = languageItem.querySelector('.download-btn');
        
        copyBtn.addEventListener('click', () => this.copyJSON(language));
        downloadBtn.addEventListener('click', () => this.downloadJSON(language));
    }


    async copyJSON(language) {
        const jsonString = JSON.stringify(this.translationResults[language], null, 2);
        
        try {
            await navigator.clipboard.writeText(jsonString);
            this.showSuccess(`JSON for ${language.toUpperCase()} copied to clipboard!`);
        } catch (error) {
            console.error('Copy failed:', error);
            this.showError('Failed to copy to clipboard. Please try again.');
        }
    }

    downloadJSON(language) {
        const jsonString = JSON.stringify(this.translationResults[language], null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `translated_${language}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        this.showSuccess(`JSON for ${language.toUpperCase()} downloaded successfully!`);
    }

    clearResults() {
        const outputSection = document.getElementById('output-section');
        const container = document.getElementById('results-container');
        
        container.innerHTML = '';
        outputSection.style.display = 'none';
        this.translationResults = {};
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showMessage(message, type) {
        const existingMessage = document.querySelector('.error, .success');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = type;
        messageDiv.textContent = message;
        
        const container = document.querySelector('.container');
        container.insertBefore(messageDiv, container.querySelector('main'));
        
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new JSONTranslator();
});