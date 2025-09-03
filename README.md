# JSON Translator

A simple, performant web application for translating JSON files into multiple languages using Google Translate's free API.

## Features

- **Multiple Input Methods**: Upload JSON files or paste JSON content directly
- **Batch Processing**: Efficiently translates multiple strings in parallel batches
- **Language Support**: Supports both 2-letter (e.g., `es`, `fr`) and 3-letter (e.g., `pap`) language codes
- **Progress Tracking**: Real-time progress indicators for each target language
- **Export Options**: Copy translated JSON to clipboard or download as files
- **Performance Optimized**: Processes unique strings only and batches API requests

## Usage

1. **Input JSON Data**:
   - Upload a `.json` file using the file selector, OR
   - Paste JSON content directly into the text area

2. **Specify Target Languages**:
   - Enter language codes separated by commas (e.g., `es, fr, de, pap`)
   - Supports both 2 and 3 letter language codes

3. **Translate**:
   - Click "Translate JSON" to start the translation process
   - Monitor progress for each language in real-time

4. **Export Results**:
   - Copy translated JSON to clipboard
   - Download translated files for each language

## Technical Implementation

### Architecture

- **Frontend Only**: Pure HTML, CSS, and JavaScript - no backend required
- **Google Translate API**: Uses Google's free translation service via `translate.googleapis.com`
- **Batch Processing**: Groups strings into batches of 50 for efficient API usage
- **Parallel Processing**: Translates multiple languages simultaneously

### Performance Optimizations

- **Unique String Detection**: Only translates unique strings to minimize API calls
- **Batch Requests**: Groups translations to reduce network overhead
- **Async Processing**: Non-blocking translation with progress feedback
- **Rate Limiting**: Built-in delays to respect API limits

### Key Functions

#### `extractTranslatableStrings(obj)`

Recursively extracts all string values from nested JSON objects and arrays.

#### `translateBatch(texts, targetLang)`

Translates an array of strings to the target language using Google Translate API.

#### `replaceStringsInObject(obj, stringMap)`

Replaces original strings with translated versions while preserving JSON structure.

## Browser Compatibility

- Modern browsers with ES6+ support
- Requires internet connection for translation API access
- No additional dependencies or frameworks needed

## File Structure

```shell
json-translator/
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # Core translation logic and UI handling
└── README.md           # Documentation
```

## Language Code Examples

Common language codes supported:

- `en` - English
- `es` - Spanish  
- `fr` - French
- `de` - German
- `it` - Italian
- `pt` - Portuguese
- `ru` - Russian
- `ja` - Japanese
- `ko` - Korean
- `zh` - Chinese
- `pap` - Papiamento (3-letter code example)

## Error Handling

- **Invalid JSON**: Validates JSON format before processing
- **API Failures**: Gracefully handles translation API errors
- **Network Issues**: Retries failed requests and shows appropriate messages
- **Large Files**: Handles large JSON files with progress indicators

## Limitations

- Relies on Google Translate's free API which may have usage limits
- Translation quality depends on Google Translate's accuracy
- Large files may take longer to process due to API rate limiting
- Requires internet connection for translation functionality