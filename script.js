class JSONTranslator {
    constructor() {
        this.jsonData = null;
        this.targetLanguages = [];
        this.translationResults = {};
        this.currentTranslations = new Map();
        this.loadedFiles = [];
        this.variablePlaceholders = [
            /\{\{[^}]+\}\}/g,  // {{variable}}
            /\{[^}]+\}/g,     // {variable}
            /%[^%]+%/g        // %variable%
        ];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabs();
        this.setupThemeToggle();
        this.setupDragAndDrop();
    }

    setupEventListeners() {
        const fileInput = document.getElementById('json-file');
        const jsonText = document.getElementById('json-text');
        const languagesInput = document.getElementById('languages');
        const translateBtn = document.getElementById('translate-btn');

        fileInput.addEventListener('change', (e) => this.handleMultipleFileUpload(e));
        jsonText.addEventListener('input', (e) => this.handleTextInput(e));
        languagesInput.addEventListener('input', (e) => this.handleLanguagesInput(e));
        translateBtn.addEventListener('click', () => this.startTranslation());
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const themeIcon = themeToggle.querySelector('.theme-icon');
        
        themeToggle.addEventListener('click', () => {
            const body = document.body;
            const isDark = body.classList.contains('dark-theme');
            
            if (isDark) {
                body.classList.remove('dark-theme');
                themeIcon.textContent = '🌙';
                localStorage.setItem('theme', 'light');
            } else {
                body.classList.add('dark-theme');
                themeIcon.textContent = '☀️';
                localStorage.setItem('theme', 'dark');
            }
        });
        
        // Load saved theme or default to dark
        const savedTheme = localStorage.getItem('theme') || 'dark';
        if (savedTheme === 'light') {
            document.body.classList.remove('dark-theme');
            themeIcon.textContent = '🌙';
        } else {
            themeIcon.textContent = '☀️';
        }
    }

    setupDragAndDrop() {
        const dropZone = document.getElementById('file-drop-zone');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, this.preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
        });
        
        dropZone.addEventListener('drop', (e) => this.handleDrop(e), false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    handleDrop(e) {
        const files = [...e.dataTransfer.files].filter(file => 
            file.name.toLowerCase().endsWith('.json')
        );
        
        if (files.length > 0) {
            // If we already have files, append the new ones
            const shouldAppend = this.loadedFiles.length > 0;
            this.processMultipleFiles(files, shouldAppend);
        } else {
            this.showError('Please drop only JSON files.');
        }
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

    handleMultipleFileUpload(e) {
        const files = [...e.target.files].filter(file => 
            file.name.toLowerCase().endsWith('.json')
        );
        
        if (files.length === 0) {
            this.showError('Please select valid JSON files.');
            return;
        }
        
        // If we already have files, append the new ones
        const shouldAppend = this.loadedFiles.length > 0;
        this.processMultipleFiles(files, shouldAppend);
    }

    async processMultipleFiles(files, append = false) {
        if (!append) {
            this.loadedFiles = [];
        }
        
        const newFiles = [];
        
        for (const file of files) {
            // Check for duplicates
            const isDuplicate = this.loadedFiles.some(existingFile => 
                existingFile.name === file.name && existingFile.size === file.size
            );
            
            if (isDuplicate) {
                this.showError(`File "${file.name}" is already added.`);
                continue;
            }
            
            try {
                const content = await this.readFile(file);
                const jsonData = JSON.parse(content);
                
                const fileData = {
                    name: file.name,
                    size: file.size,
                    data: jsonData,
                    stringCount: this.countTranslatableValues(jsonData)
                };
                
                this.loadedFiles.push(fileData);
                newFiles.push(fileData);
                
            } catch (error) {
                this.showError(`Invalid JSON in file: ${file.name}`);
            }
        }
        
        if (this.loadedFiles.length > 0) {
            this.renderFileList();
            this.updateDropZoneText();
            
            // For single file, set as main data for backward compatibility
            if (this.loadedFiles.length === 1) {
                this.jsonData = this.loadedFiles[0].data;
            } else {
                this.jsonData = null;
            }
            
            // Show success message for new files added
            if (append && newFiles.length > 0) {
                this.showSuccess(`Added ${newFiles.length} file(s). Total: ${this.loadedFiles.length} files.`);
            }
        }
        
        // Clear the file input to allow selecting the same files again
        document.getElementById('json-file').value = '';
        
        this.validateInput();
    }

    createFileItem(fileData, index) {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.innerHTML = `
            <div class="file-details">
                <strong>${fileData.name}</strong><br>
                <small>${(fileData.size / 1024).toFixed(2)} KB • ${fileData.stringCount} translatable strings</small>
            </div>
            <button class="file-remove" onclick="translator.removeFile(${index})">×</button>
        `;
        return item;
    }

    removeFile(index) {
        this.loadedFiles.splice(index, 1);
        
        if (this.loadedFiles.length === 0) {
            document.getElementById('files-info').style.display = 'none';
            this.jsonData = null;
            this.updateDropZoneText();
        } else {
            // Re-render the file list with updated indices
            this.renderFileList();
            this.updateDropZoneText();
            
            // Update main data if only one file remains
            if (this.loadedFiles.length === 1) {
                this.jsonData = this.loadedFiles[0].data;
            } else {
                this.jsonData = null;
            }
        }
        
        this.validateInput();
    }

    renderFileList() {
        const filesInfo = document.getElementById('files-info');
        const filesContainer = document.createElement('div');
        
        this.loadedFiles.forEach((fileData, index) => {
            const fileItem = this.createFileItem(fileData, index);
            filesContainer.appendChild(fileItem);
        });
        
        filesInfo.innerHTML = '';
        filesInfo.appendChild(filesContainer);
        filesInfo.style.display = 'block';
    }

    updateDropZoneText() {
        const dropZoneText = document.getElementById('drop-zone-text');
        const dropZoneHelp = document.getElementById('drop-zone-help');
        
        if (this.loadedFiles.length === 0) {
            dropZoneText.textContent = 'Drop JSON files here or click to select';
            dropZoneHelp.textContent = 'Supports multiple files • .json format only';
        } else {
            dropZoneText.textContent = 'Add more JSON files';
            dropZoneHelp.textContent = `${this.loadedFiles.length} file(s) loaded • Click or drop to add more`;
        }
    }

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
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
        const hasData = this.jsonData !== null || this.loadedFiles.length > 0;
        const hasLanguages = this.targetLanguages.length > 0;
        const isValid = hasData && hasLanguages;
        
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

    preserveVariables(text) {
        if (!document.getElementById('preserve-variables').checked) {
            return { text, variables: [] };
        }
        
        const variables = [];
        let processedText = text;
        
        this.variablePlaceholders.forEach((regex, index) => {
            processedText = processedText.replace(regex, (match) => {
                const placeholder = `__VAR_${variables.length}__`;
                variables.push({ placeholder, original: match });
                return placeholder;
            });
        });
        
        return { text: processedText, variables };
    }

    restoreVariables(translatedText, variables) {
        let result = translatedText;
        variables.forEach(({ placeholder, original }) => {
            result = result.replace(new RegExp(placeholder, 'g'), original);
        });
        return result;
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
        
        if (this.loadedFiles.length > 1) {
            await this.processBulkFiles();
        } else {
            const data = this.jsonData || this.loadedFiles[0]?.data;
            const fileName = this.loadedFiles[0]?.name || 'pasted-content';
            await this.processSingleFile(data, fileName);
        }
    }

    async processSingleFile(jsonData, fileName) {
        this.setupLanguageItems(fileName);
        
        const strings = this.extractTranslatableStrings(jsonData);
        const uniqueStrings = [...new Set(strings)];
        
        this.showSuccess(`Found ${uniqueStrings.length} unique strings to translate in ${fileName}`);
        
        const batchSize = 50;
        
        // Process all languages in parallel
        const translationPromises = this.targetLanguages.map(language => 
            this.translateToLanguage(language, uniqueStrings, batchSize, jsonData, fileName)
        );
        
        await Promise.all(translationPromises);
    }

    async processBulkFiles() {
        this.setupBulkLanguageItems();
        
        const totalStrings = this.loadedFiles.reduce((sum, file) => 
            sum + this.countTranslatableValues(file.data), 0
        );
        
        this.showSuccess(`Processing ${this.loadedFiles.length} files with ${totalStrings} total translatable strings`);
        
        const batchSize = 50;
        
        // Process each file for each language
        for (const fileData of this.loadedFiles) {
            const strings = this.extractTranslatableStrings(fileData.data);
            const uniqueStrings = [...new Set(strings)];
            
            const promises = this.targetLanguages.map(language => 
                this.translateToLanguage(language, uniqueStrings, batchSize, fileData.data, fileData.name)
            );
            
            await Promise.all(promises);
        }
    }

    async translateToLanguage(targetLang, strings, batchSize, jsonData, fileName = '') {
        const languageItem = this.getLanguageItem(targetLang, fileName);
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
        
        const translatedJSON = this.replaceStringsInObject(jsonData, translationMap);
        const resultKey = fileName ? `${targetLang}_${fileName}` : targetLang;
        this.translationResults[resultKey] = translatedJSON;
        
        this.completeLanguageTranslation(languageItem, targetLang, translatedJSON, fileName);
    }

    async translateBatch(texts, targetLang) {
        const API_URL = 'https://translate.googleapis.com/translate_a/single';
        
        const promises = texts.map(async (originalText) => {
            const { text, variables } = this.preserveVariables(originalText);
            const url = `${API_URL}?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
            
            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data && data[0] && data[0][0] && data[0][0][0]) {
                    const translatedText = data[0][0][0];
                    return this.restoreVariables(translatedText, variables);
                }
                
                return originalText;
                
            } catch (error) {
                console.error(`Translation error for "${originalText}":`, error);
                return originalText;
            }
        });
        
        return Promise.all(promises);
    }

    setupLanguageItems(fileName = '') {
        const outputSection = document.getElementById('output-section');
        const container = document.getElementById('results-container');
        
        container.innerHTML = '';
        
        // Create items for all target languages immediately
        this.targetLanguages.forEach(language => {
            const item = this.createLanguageItem(language, fileName);
            container.appendChild(item);
        });
        
        outputSection.style.display = 'block';
    }

    setupBulkLanguageItems() {
        const outputSection = document.getElementById('output-section');
        const container = document.getElementById('results-container');
        
        container.innerHTML = '';
        
        // Create sections for each file
        this.loadedFiles.forEach(fileData => {
            const fileSection = document.createElement('div');
            fileSection.className = 'file-section';
            fileSection.innerHTML = `<h3 class="file-section-title">${fileData.name}</h3>`;
            
            this.targetLanguages.forEach(language => {
                const item = this.createLanguageItem(language, fileData.name);
                item.dataset.fileName = fileData.name;
                fileSection.appendChild(item);
            });
            
            container.appendChild(fileSection);
        });
        
        outputSection.style.display = 'block';
    }

    createLanguageItem(language, fileName = '') {
        const item = document.createElement('div');
        item.className = 'language-item';
        item.dataset.language = language;
        if (fileName) item.dataset.fileName = fileName;
        
        const displayName = fileName ? `${language.toUpperCase()} (${fileName})` : language.toUpperCase();
        
        item.innerHTML = `
            <div class="language-header">
                <h3>Translating to ${displayName}</h3>
                <div class="language-actions" style="display: none;">
                    <button class="copy-btn" data-lang="${language}" data-file="${fileName}">Copy JSON</button>
                    <button class="download-btn" data-lang="${language}" data-file="${fileName}">Download JSON</button>
                </div>
            </div>
            <div class="progress-bar">
                <div class="progress-fill"></div>
            </div>
            <div class="progress-text">Waiting to start...</div>
        `;
        
        return item;
    }

    getLanguageItem(language, fileName = '') {
        if (fileName) {
            return document.querySelector(`[data-language="${language}"][data-file-name="${fileName}"]`);
        }
        return document.querySelector(`[data-language="${language}"]:not([data-file-name])`);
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

    completeLanguageTranslation(languageItem, language, translatedJSON, fileName = '') {
        const progressFill = languageItem.querySelector('.progress-fill');
        const progressText = languageItem.querySelector('.progress-text');
        const languageActions = languageItem.querySelector('.language-actions');
        const languageHeader = languageItem.querySelector('.language-header h3');
        
        // Update visual state to completed
        languageItem.classList.add('completed');
        progressFill.classList.add('completed');
        progressText.textContent = 'Translation completed!';
        
        const displayName = fileName ? `${language.toUpperCase()} (${fileName})` : language.toUpperCase();
        languageHeader.textContent = `Translated JSON (${displayName})`;
        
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
        
        copyBtn.addEventListener('click', (e) => {
            const lang = e.target.dataset.lang;
            const file = e.target.dataset.file;
            this.copyJSON(lang, file);
        });
        
        downloadBtn.addEventListener('click', (e) => {
            const lang = e.target.dataset.lang;
            const file = e.target.dataset.file;
            this.downloadJSON(lang, file);
        });
    }


    async copyJSON(language, fileName = '') {
        const resultKey = fileName ? `${language}_${fileName}` : language;
        const jsonString = JSON.stringify(this.translationResults[resultKey], null, 2);
        
        try {
            await navigator.clipboard.writeText(jsonString);
            const displayName = fileName ? `${language.toUpperCase()} (${fileName})` : language.toUpperCase();
            this.showSuccess(`JSON for ${displayName} copied to clipboard!`);
        } catch (error) {
            console.error('Copy failed:', error);
            this.showError('Failed to copy to clipboard. Please try again.');
        }
    }

    downloadJSON(language, fileName = '') {
        const resultKey = fileName ? `${language}_${fileName}` : language;
        const jsonString = JSON.stringify(this.translationResults[resultKey], null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        
        if (fileName) {
            const baseName = fileName.replace('.json', '');
            a.download = `${baseName}_${language}.json`;
        } else {
            a.download = `translated_${language}.json`;
        }
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        
        const displayName = fileName ? `${language.toUpperCase()} (${fileName})` : language.toUpperCase();
        this.showSuccess(`JSON for ${displayName} downloaded successfully!`);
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

let translator;

document.addEventListener('DOMContentLoaded', () => {
    translator = new JSONTranslator();
});