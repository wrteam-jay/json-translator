# JSON Translator

A developer-focused web tool for translating JSON files into multiple languages using Google Translate's free API. Dark theme, bulk file processing, and smart deduplication.

![JSON Translator](https://img.shields.io/badge/JSON-Translator-blue?style=for-the-badge)
![No Backend](https://img.shields.io/badge/Backend-None%20Required-green?style=for-the-badge)

## Features

### File Management

- **Multiple file drag & drop** support
- **Additive file selection** - keep adding files until ready
- **Duplicate detection** prevents adding same files twice
- **Individual file removal** with string count display

### Translation Engine

- **Chunked API requests** - packs strings into ~4500 char chunks, drastically reducing API calls
- **Cross-file deduplication** - identical strings across files are translated only once
- **Parallel language processing** - all target languages translate simultaneously
- **Retry with exponential backoff** on 429/503 rate limits (up to 3 retries)
- **Variable preservation** for `{{var}}`, `{var}}`, `%var%` patterns
- **Nested object translation** - recursively translates all string values

### Language Support

- **2 and 3 letter codes** (e.g., `es`, `fr`, `pap`)
- **Multiple languages** with comma separation
- **Auto source detection**

### Export

- **Copy to clipboard** or **download** per language
- **Smart naming** (e.g., `filename_es.json`)
- **JSON preview** of results

## Quick Start

1. Open `index.html` in any modern browser
2. Drop/select JSON files or paste content
3. Enter target language codes (e.g., `es, fr, de`)
4. Click "Translate JSON"
5. Copy or download results

## Usage Examples

### Single File

```
Upload: config.json
Languages: es, fr, de
Results: config_es.json, config_fr.json, config_de.json
```

### Bulk Files (with deduplication)

```
Upload: app.json, errors.json, ui.json
Languages: es, fr
Output: "Processing 3 files - 450 unique strings across 620 total"
# Only 450 strings translated per language, applied to all 3 files
```

### Variable Preservation

```json
{
  "welcome": "Hello {{name}}!",
  "count": "You have {count} items",
  "path": "File saved to %PATH%"
}
```

Check "Preserve variables" - variables remain untouched in translations.

## Architecture

### Frontend Only - No Backend

- Pure HTML/CSS/JavaScript
- Google Translate API via direct HTTP requests
- No server, no build process, no dependencies

### Performance

- **Chunk packing** - strings concatenated with separators up to ~4500 chars per request (vs 1 request per string)
- **Cross-file dedup** - `Set`-based deduplication by string value across all uploaded files
- **Parallel languages** - all target languages process concurrently
- **Rate limit resilience** - exponential backoff (1s, 2s, 4s) on 429/503 responses
- **200ms pacing** between chunks to avoid triggering rate limits

### File Structure

```
json-translator/
├── index.html      # Application markup
├── style.css       # Dark theme styles
├── script.js       # Translation engine
├── favicon.svg     # Indigo JSON icon
└── README.md
```

## Language Codes

### Common 2-Letter

`en` English, `es` Spanish, `fr` French, `de` German, `it` Italian, `pt` Portuguese, `ru` Russian, `ja` Japanese, `ko` Korean, `zh` Chinese, `ar` Arabic, `hi` Hindi

### 3-Letter Examples

`pap` Papiamento, `cat` Catalan, `eus` Basque, `glg` Galician

### Input Format

```
es, fr, de, pap     # Multiple languages
es                   # Single language
ES, FR               # Case insensitive
```

## Limitations

- **Google Translate free tier** - unofficial endpoint, no SLA, IP-based rate limiting
- **Large files** (>1000 strings) may take a few minutes
- **Translation quality** depends on Google Translate; isolated strings may lose context
- **Variable patterns** - only `{{}}`, `{}`, `%%` are preserved
- **Browser requirement** - Chrome 90+, Firefox 88+, Safari 14+
- **Internet connection** required

## Development

1. Clone the repo
2. Open `index.html` in a browser
3. Edit files, refresh to test

No npm, no build tools, no compilation.
