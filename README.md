# JSON Translator 🌐

A powerful, developer-focused web application for translating JSON files into multiple languages using Google Translate's free API. Features a modern dark theme, bulk file processing, and advanced developer tools.

![JSON Translator](https://img.shields.io/badge/JSON-Translator-blue?style=for-the-badge)
![Dark Theme](https://img.shields.io/badge/Theme-Dark%20%2F%20Light-purple?style=for-the-badge)
![No Backend](https://img.shields.io/badge/Backend-None%20Required-green?style=for-the-badge)

## ✨ Features

### 🎨 **Modern Interface**

- **Dark theme by default** with light/dark toggle
- **Professional design** optimized for developers
- **Responsive layout** works on desktop and mobile
- **Custom favicon** with JSON/translation branding

### 📁 **Advanced File Management**

- **Multiple file drag & drop** support
- **Additive file selection** - keep adding files until ready to translate
- **Smart duplicate detection** prevents adding same files twice
- **Individual file removal** with visual feedback
- **File size and string count display**

### ⚡ **Bulk Processing**

- **Process multiple files simultaneously**
- **Parallel translation** for all languages
- **Individual progress tracking** per file and language
- **Organized results** with clear file separation

### 🔧 **Developer Tools**

- **Variable preservation** for `{{variables}}`, `{variables}`, `%variables%`
- **Nested object translation** (translates all string values recursively)
- **Auto language detection** from source content
- **Batch API optimization** (50 strings per request)
- **Smart rate limiting** with built-in delays

### 🌍 **Language Support**

- **2 and 3 letter codes** (e.g., `es`, `fr`, `pap`)
- **Multiple languages at once** with comma separation
- **Language presets** support for common combinations
- **Real-time progress** for each target language

### 📤 **Export Options**

- **Copy to clipboard** for quick use
- **Download individual files** per language
- **Smart naming** (e.g., `filename_es.json`, `filename_fr.json`)
- **JSON preview** with syntax highlighting

## 🚀 Quick Start

1. **Open** `index.html` in any modern browser
2. **Drop/select** your JSON files or paste content
3. **Enter** target language codes (e.g., `es, fr, de, pap`)
4. **Click** "Translate JSON" and monitor progress
5. **Copy** or **download** your translated files

## 🎯 Usage Examples

### Single File Translation

```bash
# Upload: config.json
# Languages: es, fr, de
# Results: config_es.json, config_fr.json, config_de.json
```

### Bulk File Processing

```bash
# Upload: app.json, errors.json, ui.json
# Languages: es, fr
# Results: app_es.json, app_fr.json, errors_es.json, etc.
```

### Variable Preservation

```json
{
  "welcome": "Hello {{name}}!",
  "count": "You have {count} items",
  "path": "File saved to %PATH%"
}
```
☑️ **Preserve variables** → Variables remain unchanged in translations

## 🏗️ Technical Architecture

### **Frontend Only** - No Backend Required

- **Pure HTML/CSS/JavaScript** - runs entirely in browser
- **Google Translate API** via direct HTTP requests
- **Local processing** with smart caching
- **No server setup** needed

### **Performance Optimizations**

- **Unique string detection** - eliminates duplicate translations
- **Parallel processing** - all languages translate simultaneously  
- **Batch requests** - groups strings for efficiency
- **Smart caching** - avoids re-translating same content
- **Progressive enhancement** - works without JavaScript (basic functionality)

### **Key Components**

#### `JSONTranslator` Class

Main application class handling file management, translation orchestration, and UI updates.

#### `translateBatch(texts, targetLang)` 

Core translation function with variable preservation and error handling.

#### `preserveVariables(text)` / `restoreVariables(text, variables)`

Protects placeholder variables during translation process.

#### File Management System

Handles multiple files, drag & drop, duplicate detection, and additive selection.

## 🎨 UI/UX Features

### **Dark Theme First**

- **Developer-optimized** dark color scheme
- **High contrast** for accessibility
- **Smooth transitions** between themes
- **Saved preferences** in localStorage

### **Intuitive File Management**

- **Visual drag & drop zone** with hover states
- **File cards** showing size and string count
- **Remove buttons** for individual files
- **Dynamic help text** showing current state

### **Progress Visualization**

- **Per-language progress bars** with real-time updates
- **Status indicators** (waiting, translating, completed)
- **Visual state changes** (blue → green when done)
- **Completion notifications** with success messages

## 📋 File Structure

```shell
json-translator/
├── index.html          # Main application structure
├── style.css           # Dark/light theme styles + responsive design
├── script.js           # Core translation logic + file management
├── favicon.svg         # Custom JSON translator icon
└── README.md          # This documentation
```

## 🌍 Language Code Reference

### **Common 2-Letter Codes**

- `en` - English | `es` - Spanish | `fr` - French | `de` - German
- `it` - Italian | `pt` - Portuguese | `ru` - Russian | `ja` - Japanese
- `ko` - Korean | `zh` - Chinese | `ar` - Arabic | `hi` - Hindi

### **3-Letter Code Examples**

- `pap` - Papiamento | `cat` - Catalan | `eus` - Basque
- `glg` - Galician | `ast` - Asturian

### **Input Format**

```txt
es, fr, de, pap          # Multiple languages
es                       # Single language
ES, FR, DE               # Case insensitive
```

## ⚠️ Error Handling & Edge Cases

### **Robust Input Validation**

- ✅ JSON syntax validation with error messages
- ✅ File format checking (.json only)
- ✅ Duplicate file prevention
- ✅ Empty language code handling

### **Translation Resilience**

- ✅ API failure graceful degradation
- ✅ Network timeout handling
- ✅ Partial success scenarios
- ✅ Rate limit respect

### **User Experience**

- ✅ Clear error messages
- ✅ Progress indication during long operations
- ✅ Success confirmations
- ✅ Undo-like functionality (remove files)

## 🔧 Advanced Configuration

### **Variable Preservation Patterns**

The system automatically detects and preserves:

- `{{variable}}` - Double brace variables
- `{variable}` - Single brace variables  
- `%variable%` - Percent-wrapped variables

### **Batch Processing Optimization**

- **Batch size**: 50 strings per API request
- **Delay**: 100ms between batches
- **Parallel limit**: All languages process simultaneously
- **Memory efficient**: Processes files individually

### **Browser Compatibility**

- **Modern browsers** (Chrome 90+, Firefox 88+, Safari 14+)
- **ES6+ features** required
- **Local storage** for theme preferences
- **Clipboard API** for copy functionality

## 🚨 Limitations & Considerations

### **API Dependencies**

- **Google Translate free tier** may have usage limits
- **Internet connection** required for translation
- **CORS restrictions** may apply in some environments

### **Performance Considerations**

- **Large files** (>1000 strings) may take several minutes
- **API rate limiting** causes delays between requests
- **Memory usage** scales with file size and language count

### **Translation Quality**

- **Quality depends** on Google Translate accuracy
- **Context loss** may occur with isolated strings
- **Technical terms** may not translate perfectly
- **Variable preservation** works for common patterns only

## 🤝 Contributing

This is a standalone project designed for simplicity and ease of use. The entire application runs in a single HTML file with no build process required.

### **Development Setup**

1. Clone repository
2. Open `index.html` in browser
3. Make changes to HTML/CSS/JS files
4. Refresh browser to test

### **No Build Process**

- Pure web technologies only
- No npm, webpack, or compilation
- Direct file editing and testing

---

**🤖 Built with Claude Code** | **⚡ Zero Backend Required** | **🌙 Dark Theme First**
