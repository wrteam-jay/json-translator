class JSONTranslator {
    constructor() {
        this.jsonData = null;
        this.targetLanguages = [];
        this.translationResults = {};
        this.loadedFiles = [];
        this.blockedWarningShown = false;
        this.lastContext = null;
        this.activeSuggestionIndex = -1;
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
        languagesInput.addEventListener('keydown', (e) => this.handleLanguagesKeydown(e));
        languagesInput.addEventListener('blur', () => {
            // Let a click on a suggestion register before the dropdown disappears
            setTimeout(() => this.hideSuggestions(), 150);
        });
        translateBtn.addEventListener('click', () => this.startTranslation());

        document.getElementById('retry-failed-btn').addEventListener('click', () => this.retryAllFailed());
    }

    setupDragAndDrop() {
        const dropZone = document.getElementById('file-drop-zone');
        const fileInput = document.getElementById('json-file');

        // The real file input is visually hidden (see .sr-only-input) so the zone itself
        // is the click/keyboard target — forward activation to it.
        dropZone.addEventListener('click', () => fileInput.click());
        dropZone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInput.click();
            }
        });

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

                tabBtns.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                tabContents.forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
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

        const details = document.createElement('div');
        details.className = 'file-details';
        const strong = document.createElement('strong');
        strong.textContent = fileData.name;
        const small = document.createElement('small');
        small.textContent = `${(fileData.size / 1024).toFixed(2)} KB • ${fileData.stringCount} translatable strings`;
        details.appendChild(strong);
        details.appendChild(document.createElement('br'));
        details.appendChild(small);

        const removeBtn = document.createElement('button');
        removeBtn.className = 'file-remove';
        removeBtn.textContent = '\u00d7';
        removeBtn.addEventListener('click', () => this.removeFile(index));

        item.appendChild(details);
        item.appendChild(removeBtn);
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
        const value = e.target.value;
        const segments = value.split(',').map(s => s.trim()).filter(Boolean);
        const stillTyping = segments.length > 0 && !/,\s*$/.test(value);

        const resolved = segments.map(token => resolveLanguageCode(token));

        // Dedupe by resolved Google code (e.g. "ka" and "kat" both -> ka)
        const seen = new Set();
        this.targetLanguages = resolved
            .filter(r => r.resolved)
            .filter(r => {
                if (seen.has(r.code)) return false;
                seen.add(r.code);
                return true;
            })
            .map(r => r.code);

        this.renderLanguagesPreview(resolved);
        this.validateInput();

        // Show name/code suggestions for whatever the user is still typing
        if (stillTyping) {
            this.updateSuggestions(segments[segments.length - 1]);
        } else {
            this.hideSuggestions();
        }
    }

    updateSuggestions(query) {
        const dropdown = document.getElementById('languages-suggestions');
        if (!dropdown) return;

        const matches = searchLanguages(query);
        if (matches.length === 0) {
            this.hideSuggestions();
            return;
        }

        this.activeSuggestionIndex = -1;
        dropdown.innerHTML = matches.map((m, i) =>
            `<div class="lang-suggestion" id="lang-sugg-${i}" role="option" data-code="${m.code}">${m.name} <code>${m.code}</code></div>`
        ).join('');
        dropdown.hidden = false;
        document.getElementById('languages').setAttribute('aria-expanded', 'true');

        dropdown.querySelectorAll('.lang-suggestion').forEach(el => {
            el.addEventListener('mousedown', (evt) => {
                evt.preventDefault(); // keep input focus, fire before blur
                this.selectSuggestion(el.dataset.code);
            });
        });
    }

    hideSuggestions() {
        const dropdown = document.getElementById('languages-suggestions');
        if (dropdown) {
            dropdown.hidden = true;
            dropdown.innerHTML = '';
        }
        this.activeSuggestionIndex = -1;
        const input = document.getElementById('languages');
        input.removeAttribute('aria-activedescendant');
        input.setAttribute('aria-expanded', 'false');
    }

    // Moves the keyboard-highlighted suggestion by `delta` (wraps around) and reflects it via
    // a highlight class + aria-activedescendant, since Enter/Tab previously only ever picked #1.
    moveSuggestionHighlight(delta) {
        const dropdown = document.getElementById('languages-suggestions');
        const items = [...dropdown.querySelectorAll('.lang-suggestion')];
        if (items.length === 0) return;

        items.forEach(el => el.classList.remove('active'));
        this.activeSuggestionIndex = (this.activeSuggestionIndex + delta + items.length) % items.length;

        const active = items[this.activeSuggestionIndex];
        active.classList.add('active');
        active.scrollIntoView({ block: 'nearest' });
        document.getElementById('languages').setAttribute('aria-activedescendant', active.id);
    }

    selectSuggestion(code) {
        const input = document.getElementById('languages');
        const segments = input.value.split(',').map(s => s.trim()).filter(Boolean);
        segments[segments.length - 1] = code; // replace the in-progress token with its resolved code
        input.value = segments.join(', ') + ', ';

        this.hideSuggestions();
        input.focus();
        this.handleLanguagesInput({ target: input });
    }

    handleLanguagesKeydown(e) {
        const dropdown = document.getElementById('languages-suggestions');
        if (!dropdown || dropdown.hidden) return;

        if (e.key === 'Escape') {
            this.hideSuggestions();
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.moveSuggestionHighlight(1);
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.moveSuggestionHighlight(-1);
            return;
        }

        if (e.key === 'Enter' || e.key === 'Tab') {
            const highlighted = dropdown.querySelector('.lang-suggestion.active');
            const target = highlighted || dropdown.querySelector('.lang-suggestion');
            if (target) {
                e.preventDefault();
                this.selectSuggestion(target.dataset.code);
            }
        }
    }

    renderLanguagesPreview(resolvedCodes) {
        const container = document.getElementById('languages-preview');
        if (!container) return;

        if (resolvedCodes.length === 0) {
            container.innerHTML = '';
            return;
        }

        const esc = (str) => String(str).replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[ch]));

        container.innerHTML = resolvedCodes.map(r => {
            if (!r.resolved) {
                return `<span class="lang-chip lang-chip-unknown" title="Unrecognized language code">${esc(r.raw)} &rarr; unknown code</span>`;
            }
            const via = r.aliased ? ` <span class="lang-chip-via">(via ${esc(r.raw)})</span>` : '';
            return `<span class="lang-chip">${esc(r.name)} <code>${esc(r.code)}</code>${via}</span>`;
        }).join('');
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
        
        this.variablePlaceholders.forEach((regex) => {
            const freshRegex = new RegExp(regex.source, regex.flags);
            processedText = processedText.replace(freshRegex, (match) => {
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

        this.lastContext = { type: 'single', jsonData, fileName, strings: uniqueStrings };

        // Process all languages in parallel
        const translationPromises = this.targetLanguages.map(language =>
            this.translateToLanguage(language, uniqueStrings, jsonData, fileName)
        );

        await Promise.all(translationPromises);
    }

    async processBulkFiles() {
        this.setupBulkLanguageItems();

        const totalStrings = this.loadedFiles.reduce((sum, file) =>
            sum + this.countTranslatableValues(file.data), 0
        );

        // Collect all unique strings across all files to translate once per language
        const globalStrings = new Set();
        for (const fileData of this.loadedFiles) {
            for (const str of this.extractTranslatableStrings(fileData.data)) {
                globalStrings.add(str);
            }
        }
        const uniqueGlobalStrings = [...globalStrings];

        this.showSuccess(`Processing ${this.loadedFiles.length} files — ${uniqueGlobalStrings.length} unique strings across ${totalStrings} total`);

        this.lastContext = { type: 'bulk', strings: uniqueGlobalStrings };

        // Translate all unique strings once per language, then apply to each file
        const translationPromises = this.targetLanguages.map(language =>
            this.runBulkLanguage(language, uniqueGlobalStrings)
        );

        await Promise.all(translationPromises);
    }

    // Translates uniqueGlobalStrings once for `language`, then applies the result to every
    // loaded file's language card. Shared by the initial bulk run and per-language retries.
    async runBulkLanguage(language, uniqueGlobalStrings) {
        for (const fileData of this.loadedFiles) {
            const item = this.getLanguageItem(language, fileData.name);
            this.updateLanguageProgress(item, 0, uniqueGlobalStrings.length, 'started');
        }

        const { translationMap, failedCount } = await this.translateStrings(language, uniqueGlobalStrings, uniqueGlobalStrings.length, (count) => {
            for (const fileData of this.loadedFiles) {
                const item = this.getLanguageItem(language, fileData.name);
                this.updateLanguageProgress(item, count, uniqueGlobalStrings.length, 'translating');
            }
        });

        for (const fileData of this.loadedFiles) {
            const translatedJSON = this.replaceStringsInObject(fileData.data, translationMap);
            const resultKey = `${language}_${fileData.name}`;
            this.translationResults[resultKey] = translatedJSON;

            const languageItem = this.getLanguageItem(language, fileData.name);
            this.completeLanguageTranslation(languageItem, language, translatedJSON, fileData.name, failedCount, uniqueGlobalStrings.length);
        }
    }

    async translateToLanguage(targetLang, strings, jsonData, fileName = '') {
        const languageItem = this.getLanguageItem(targetLang, fileName);
        this.updateLanguageProgress(languageItem, 0, strings.length, 'started');

        const { translationMap, failedCount } = await this.translateStrings(targetLang, strings, strings.length, (count) => {
            this.updateLanguageProgress(languageItem, count, strings.length, 'translating');
        });

        const translatedJSON = this.replaceStringsInObject(jsonData, translationMap);
        const resultKey = fileName ? `${targetLang}_${fileName}` : targetLang;
        this.translationResults[resultKey] = translatedJSON;

        this.completeLanguageTranslation(languageItem, targetLang, translatedJSON, fileName, failedCount, strings.length);
    }

    async translateStrings(targetLang, strings, totalForProgress, onProgress) {
        const translationMap = new Map();
        let failedCount = 0;

        const processed = strings.map(original => {
            const { text, variables } = this.preserveVariables(original);
            return { original, text, variables };
        });

        // Use a numeric separator that Google Translate won't translate
        const CHAR_LIMIT = 4500;
        const SEPARATOR = '\n\n78932614\n\n';
        const SEPARATOR_REGEX = /\s*78932614\s*/;
        const chunks = this.packChunks(processed, SEPARATOR, CHAR_LIMIT);
        let translatedCount = 0;

        for (const chunk of chunks) {
            try {
                if (chunk.length === 1) {
                    // Single string, no concatenation needed
                    const translated = await this.translateWithRetry(chunk[0].text, targetLang);
                    const restored = this.restoreVariables(translated.trim(), chunk[0].variables);
                    translationMap.set(chunk[0].original, restored);
                } else {
                    const combined = chunk.map(p => p.text).join(SEPARATOR);
                    const translatedCombined = await this.translateWithRetry(combined, targetLang);
                    const parts = translatedCombined.split(SEPARATOR_REGEX);

                    if (parts.length === chunk.length) {
                        // Split matched — use concatenated results
                        for (let j = 0; j < chunk.length; j++) {
                            const translated = (parts[j] || '').trim();
                            const restored = this.restoreVariables(
                                translated || chunk[j].original,
                                chunk[j].variables
                            );
                            translationMap.set(chunk[j].original, restored);
                        }
                    } else {
                        // Split mismatch — fallback to individual translation
                        console.warn(`Chunk split mismatch (expected ${chunk.length}, got ${parts.length}), falling back to individual requests`);
                        for (const p of chunk) {
                            try {
                                const translated = await this.translateWithRetry(p.text, targetLang);
                                const restored = this.restoreVariables(translated.trim(), p.variables);
                                translationMap.set(p.original, restored);
                            } catch (err) {
                                translationMap.set(p.original, p.original);
                                failedCount++;
                            }
                            await this.delay(100);
                        }
                    }
                }
            } catch (error) {
                console.error(`Error translating chunk for ${targetLang}:`, error);
                for (const p of chunk) {
                    translationMap.set(p.original, p.original);
                    failedCount++;
                }
            }

            translatedCount += chunk.length;
            if (onProgress) onProgress(translatedCount);
            await this.delay(200);
        }

        return { translationMap, failedCount };
    }

    packChunks(processed, separator, charLimit) {
        const chunks = [];
        let current = [];
        let currentLen = 0;

        for (const item of processed) {
            const addition = currentLen === 0
                ? item.text.length
                : separator.length + item.text.length;

            if (currentLen + addition > charLimit && current.length > 0) {
                chunks.push(current);
                current = [item];
                currentLen = item.text.length;
            } else {
                current.push(item);
                currentLen += addition;
            }
        }
        if (current.length > 0) chunks.push(current);
        return chunks;
    }

    async translateWithRetry(text, targetLang, maxRetries = 3) {
        const API_URL = 'https://translate.googleapis.com/translate_a/single';
        const url = `${API_URL}?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                const response = await fetch(url);

                if (response.status === 429 || response.status === 503) {
                    if (attempt < maxRetries) {
                        const backoff = Math.pow(2, attempt) * 1000;
                        console.warn(`Rate limited (${response.status}), retrying in ${backoff}ms...`);
                        await this.delay(backoff);
                        continue;
                    }
                    throw new Error(`Rate limited after ${maxRetries} retries`);
                }

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();

                // The API returns translation in segments — join them all
                if (data?.[0]) {
                    return data[0]
                        .filter(segment => segment?.[0])
                        .map(segment => segment[0])
                        .join('');
                }

                return text;
            } catch (error) {
                if (attempt < maxRetries && error.name !== 'AbortError') {
                    const backoff = Math.pow(2, attempt) * 1000;
                    await this.delay(backoff);
                    continue;
                }
                throw error;
            }
        }
        return text;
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
            const title = document.createElement('h3');
            title.className = 'file-section-title';
            title.textContent = fileData.name;
            fileSection.appendChild(title);
            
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
        
        const langName = GOOGLE_LANGUAGES[language];
        const langLabel = langName ? `${langName} (${language})` : language.toUpperCase();
        const displayName = fileName ? `${langLabel} - ${fileName}` : langLabel;

        item.innerHTML = `
            <div class="language-header">
                <h3>Translating to ${displayName}</h3>
                <div class="language-actions" style="display: none;">
                    <button class="copy-btn" data-lang="${language}" data-file="${fileName}">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                            <path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5" stroke="currentColor" stroke-width="1.3"/>
                        </svg>
                        Copy JSON
                    </button>
                    <button class="download-btn" data-lang="${language}" data-file="${fileName}">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M8 2v8M8 10L5 7M8 10l3-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M3 12v1.5A1.5 1.5 0 004.5 15h7a1.5 1.5 0 001.5-1.5V12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                        </svg>
                        Download JSON
                    </button>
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

    completeLanguageTranslation(languageItem, language, translatedJSON, fileName = '', failedCount = 0, totalCount = 0) {
        const progressFill = languageItem.querySelector('.progress-fill');
        const progressText = languageItem.querySelector('.progress-text');
        const languageActions = languageItem.querySelector('.language-actions');
        const languageHeader = languageItem.querySelector('.language-header h3');

        const totalFailure = failedCount > 0 && failedCount === totalCount;
        const partialFailure = failedCount > 0 && !totalFailure;

        // Update visual state to completed (or flag total/partial failure instead of a false "completed")
        languageItem.classList.add('completed');
        progressFill.classList.add('completed');
        progressText.textContent = failedCount > 0
            ? `${totalCount - failedCount} / ${totalCount} strings translated`
            : 'Translation completed!';

        if (totalFailure) {
            languageItem.classList.add('has-errors');
            progressFill.classList.add('has-errors');
        } else if (partialFailure) {
            languageItem.classList.add('has-warnings');
            progressFill.classList.add('has-warnings');
        }

        if (totalFailure && !this.blockedWarningShown) {
            this.blockedWarningShown = true;
            this.showError('Google Translate is blocking/rate-limiting this network — results are untranslated. Try a VPN or a different network.');
        }

        const langName = GOOGLE_LANGUAGES[language];
        const langLabel = langName ? `${langName} (${language})` : language.toUpperCase();
        const displayName = fileName ? `${langLabel} - ${fileName}` : langLabel;
        languageHeader.textContent = `Translated JSON (${displayName})`;

        // Add (or replace) the admonition explaining any failure, styled like the app's existing error/success banners
        const existingAdmonition = languageItem.querySelector('.admonition');
        if (existingAdmonition) existingAdmonition.remove();

        if (failedCount > 0) {
            const admonition = document.createElement('div');
            admonition.className = totalFailure ? 'admonition admonition-error' : 'admonition admonition-warning';
            admonition.innerHTML = `
                <span class="admonition-icon">${totalFailure ? '✕' : '⚠'}</span>
                <div class="admonition-body">
                    <strong>${totalFailure ? 'Translation blocked' : 'Some strings failed'}</strong>
                    <p>${totalFailure
                        ? `Google Translate is blocking or rate-limiting this network — all ${totalCount} strings came back unchanged. Try a VPN or a different network, then retry.`
                        : `${failedCount} of ${totalCount} strings kept the original text after a translation error. Retry if this keeps happening, or try a VPN.`}</p>
                </div>
            `;
            const retryBtn = document.createElement('button');
            retryBtn.className = 'admonition-retry-btn';
            retryBtn.textContent = 'Retry';
            retryBtn.addEventListener('click', () => this.retryLanguageForItem(language, fileName, languageItem));
            admonition.querySelector('.admonition-body').appendChild(retryBtn);
            languageItem.appendChild(admonition);
        }

        this.updateRetryFailedButton();

        // A total failure means the JSON below is just the untouched source — showing it as a
        // "result" (with copy/download) would be misleading, so skip straight past it.
        if (totalFailure) {
            languageActions.style.display = 'none';
            const existingPreview = languageItem.querySelector('.result-preview');
            if (existingPreview) existingPreview.remove();
            return;
        }

        // Show action buttons
        languageActions.style.display = 'flex';

        // Add (or replace, e.g. after a retry) the result preview
        const existingPreview = languageItem.querySelector('.result-preview');
        if (existingPreview) existingPreview.remove();

        const jsonString = JSON.stringify(translatedJSON, null, 2);
        const preview = jsonString.length > 500 ?
            jsonString.substring(0, 500) + '...\n\n(truncated for preview)' :
            jsonString;

        const previewDiv = document.createElement('div');
        previewDiv.className = 'result-preview';
        previewDiv.textContent = preview;

        languageItem.appendChild(previewDiv);

        // Setup action button events (guarded so a retry re-running this method doesn't stack listeners)
        const copyBtn = languageItem.querySelector('.copy-btn');
        const downloadBtn = languageItem.querySelector('.download-btn');

        if (!copyBtn.dataset.bound) {
            copyBtn.dataset.bound = 'true';
            copyBtn.addEventListener('click', (e) => {
                const lang = e.currentTarget.dataset.lang;
                const file = e.currentTarget.dataset.file;
                this.copyJSON(lang, file);
            });
        }

        if (!downloadBtn.dataset.bound) {
            downloadBtn.dataset.bound = 'true';
            downloadBtn.addEventListener('click', (e) => {
                const lang = e.currentTarget.dataset.lang;
                const file = e.currentTarget.dataset.file;
                this.downloadJSON(lang, file);
            });
        }
    }

    // Clears a language card back to its pre-completion look before a retry re-runs it.
    resetLanguageItemUI(languageItem) {
        languageItem.classList.remove('completed', 'has-errors', 'has-warnings');

        const progressFill = languageItem.querySelector('.progress-fill');
        progressFill.classList.remove('completed', 'has-errors', 'has-warnings');
        progressFill.style.width = '0%';

        languageItem.querySelector('.progress-text').textContent = 'Retrying translation...';
        languageItem.querySelector('.language-actions').style.display = 'none';

        const admonition = languageItem.querySelector('.admonition');
        if (admonition) admonition.remove();

        const preview = languageItem.querySelector('.result-preview');
        if (preview) preview.remove();
    }

    // Re-runs translation for one language card (single-file mode) or for that language across
    // every loaded file (bulk mode, since they share one translation pass).
    async retryLanguageForItem(language, fileName, languageItem) {
        if (!this.lastContext) return;

        if (this.lastContext.type === 'single') {
            this.resetLanguageItemUI(languageItem);
            await this.translateToLanguage(language, this.lastContext.strings, this.lastContext.jsonData, fileName);
        } else if (this.lastContext.type === 'bulk') {
            for (const fileData of this.loadedFiles) {
                const item = this.getLanguageItem(language, fileData.name);
                if (item) this.resetLanguageItemUI(item);
            }
            await this.runBulkLanguage(language, this.lastContext.strings);
        }
    }

    // Retries every language card currently showing a total or partial failure.
    async retryAllFailed() {
        const failedItems = [...document.querySelectorAll('.language-item.has-errors, .language-item.has-warnings')];
        if (failedItems.length === 0) return;

        const btn = document.getElementById('retry-failed-btn');
        btn.disabled = true;

        try {
            const seen = new Set();
            const retries = [];
            for (const item of failedItems) {
                const language = item.dataset.language;
                const fileName = item.dataset.fileName || '';
                const key = this.lastContext?.type === 'bulk' ? language : `${language}_${fileName}`;
                if (seen.has(key)) continue;
                seen.add(key);
                retries.push(this.retryLanguageForItem(language, fileName, item));
            }

            await Promise.all(retries);
        } finally {
            btn.disabled = false;
        }
    }

    // Shows/hides the top-right "Retry Failed" button based on whether any card has a failure.
    updateRetryFailedButton() {
        const btn = document.getElementById('retry-failed-btn');
        const hasFailures = document.querySelector('.language-item.has-errors, .language-item.has-warnings') !== null;
        btn.style.display = hasFailures ? 'inline-block' : 'none';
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
            const baseName = fileName.replace(/\.json$/i, '');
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
        this.blockedWarningShown = false;
        this.lastContext = null;
        document.getElementById('retry-failed-btn').style.display = 'none';
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showMessage(message, type) {
        // Toasts stack (rather than the newest replacing whatever's showing) so concurrent
        // events — e.g. several languages finishing translation near-simultaneously — don't
        // silently clobber each other's confirmation.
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