/**
 * Language code data for Google Translate's unofficial endpoint
 * (translate.googleapis.com/translate_a/single).
 *
 * GOOGLE_LANGUAGES: codes the endpoint actually accepts, mapped to display names.
 *   Source: https://cloud.google.com/translate/docs/languages
 *
 * LANGUAGE_ALIASES: ISO 639-2 (T + B form) codes that are NOT natively accepted
 *   by the endpoint, mapped to the Google code that should be used instead.
 *   e.g. 'kat' and 'geo' (both valid ISO codes for Georgian) both fail against
 *   the endpoint -- only 'ka' works, so both alias to 'ka'.
 *
 *   Codes not listed here either work natively (2-letter ISO 639-1, or a
 *   3-letter code Google uses directly for languages with no 639-1 code,
 *   e.g. 'ceb', 'haw', 'pap') or have no Google Translate support at all.
 */

const GOOGLE_LANGUAGES = {
    ab: 'Abkhaz', ace: 'Acehnese', ach: 'Acholi', af: 'Afrikaans', sq: 'Albanian',
    alz: 'Alur', am: 'Amharic', ar: 'Arabic', hy: 'Armenian', as: 'Assamese',
    awa: 'Awadhi', ay: 'Aymara', az: 'Azerbaijani', ban: 'Balinese', bm: 'Bambara',
    ba: 'Bashkir', eu: 'Basque', btx: 'Batak Karo', bts: 'Batak Simalungun',
    bbc: 'Batak Toba', be: 'Belarusian', bem: 'Bemba', bn: 'Bengali', bew: 'Betawi',
    bho: 'Bhojpuri', bik: 'Bikol', bs: 'Bosnian', br: 'Breton', bg: 'Bulgarian',
    bua: 'Buryat', yue: 'Cantonese', ca: 'Catalan', ceb: 'Cebuano',
    ny: 'Chichewa (Nyanja)', zh: 'Chinese (Simplified)', 'zh-CN': 'Chinese (Simplified)',
    'zh-TW': 'Chinese (Traditional)', cv: 'Chuvash', co: 'Corsican',
    crh: 'Crimean Tatar', hr: 'Croatian', cs: 'Czech', da: 'Danish', din: 'Dinka',
    dv: 'Divehi', doi: 'Dogri', dov: 'Dombe', nl: 'Dutch', dz: 'Dzongkha',
    en: 'English', eo: 'Esperanto', et: 'Estonian', ee: 'Ewe', fj: 'Fijian',
    fil: 'Filipino (Tagalog)', tl: 'Filipino (Tagalog)', fi: 'Finnish', fr: 'French',
    'fr-FR': 'French (France)', 'fr-CA': 'French (Canadian)', fy: 'Frisian',
    ff: 'Fulfulde', gaa: 'Ga', gl: 'Galician', lg: 'Ganda (Luganda)',
    ka: 'Georgian', de: 'German', el: 'Greek', gn: 'Guarani', gu: 'Gujarati',
    ht: 'Haitian Creole', cnh: 'Hakha Chin', ha: 'Hausa', haw: 'Hawaiian',
    iw: 'Hebrew', he: 'Hebrew', hil: 'Hiligaynon', hi: 'Hindi', hmn: 'Hmong',
    hu: 'Hungarian', hrx: 'Hunsrik', is: 'Icelandic', ig: 'Igbo', ilo: 'Iloko',
    id: 'Indonesian', ga: 'Irish', it: 'Italian', ja: 'Japanese',
    jw: 'Javanese', jv: 'Javanese', kn: 'Kannada', pam: 'Kapampangan',
    kk: 'Kazakh', km: 'Khmer', cgg: 'Kiga', rw: 'Kinyarwanda', ktu: 'Kituba',
    gom: 'Konkani', ko: 'Korean', kri: 'Krio', ku: 'Kurdish (Kurmanji)',
    ckb: 'Kurdish (Sorani)', ky: 'Kyrgyz', lo: 'Lao', ltg: 'Latgalian',
    la: 'Latin', lv: 'Latvian', lij: 'Ligurian', li: 'Limburgan', ln: 'Lingala',
    lt: 'Lithuanian', lmo: 'Lombard', luo: 'Luo', lb: 'Luxembourgish',
    mk: 'Macedonian', mai: 'Maithili', mak: 'Makassar', mg: 'Malagasy',
    ms: 'Malay', 'ms-Arab': 'Malay (Jawi)', ml: 'Malayalam', mt: 'Maltese',
    mi: 'Maori', mr: 'Marathi', chm: 'Meadow Mari', 'mni-Mtei': 'Meiteilon (Manipuri)',
    min: 'Minang', lus: 'Mizo', mn: 'Mongolian', my: 'Myanmar (Burmese)',
    nr: 'Ndebele (South)', new: 'Nepalbhasa (Newari)', ne: 'Nepali',
    nso: 'Northern Sotho (Sepedi)', no: 'Norwegian', nus: 'Nuer', oc: 'Occitan',
    or: 'Odia (Oriya)', om: 'Oromo', pag: 'Pangasinan', pap: 'Papiamento',
    ps: 'Pashto', fa: 'Persian', pl: 'Polish', pt: 'Portuguese',
    'pt-PT': 'Portuguese (Portugal)', 'pt-BR': 'Portuguese (Brazil)', pa: 'Punjabi',
    'pa-Arab': 'Punjabi (Shahmukhi)', qu: 'Quechua', rom: 'Romani', ro: 'Romanian',
    rn: 'Rundi', ru: 'Russian', sm: 'Samoan', sg: 'Sango', sa: 'Sanskrit',
    gd: 'Scots Gaelic', sr: 'Serbian', st: 'Sesotho', crs: 'Seychellois Creole',
    shn: 'Shan', sn: 'Shona', scn: 'Sicilian', szl: 'Silesian', sd: 'Sindhi',
    si: 'Sinhala (Sinhalese)', sk: 'Slovak', sl: 'Slovenian', so: 'Somali',
    es: 'Spanish', su: 'Sundanese', sw: 'Swahili', ss: 'Swati', sv: 'Swedish',
    tg: 'Tajik', ta: 'Tamil', tt: 'Tatar', te: 'Telugu', tet: 'Tetum',
    th: 'Thai', ti: 'Tigrinya', ts: 'Tsonga', tn: 'Tswana', tr: 'Turkish',
    tk: 'Turkmen', ak: 'Twi (Akan)', uk: 'Ukrainian', ur: 'Urdu', ug: 'Uyghur',
    uz: 'Uzbek', vi: 'Vietnamese', cy: 'Welsh', xh: 'Xhosa', yi: 'Yiddish',
    yo: 'Yoruba', yua: 'Yucatec Maya', zu: 'Zulu',
};

const LANGUAGE_ALIASES = {
    abk: 'ab', afr: 'af', sqi: 'sq', alb: 'sq', amh: 'am', ara: 'ar', hye: 'hy',
    arm: 'hy', asm: 'as', aym: 'ay', aze: 'az', bam: 'bm', bak: 'ba', eus: 'eu',
    baq: 'eu', bel: 'be', ben: 'bn', bos: 'bs', bre: 'br', bul: 'bg', cat: 'ca',
    nya: 'ny', zho: 'zh', chi: 'zh', chv: 'cv', cos: 'co', hrv: 'hr', ces: 'cs',
    cze: 'cs', dan: 'da', div: 'dv', nld: 'nl', dut: 'nl', dzo: 'dz', eng: 'en',
    epo: 'eo', est: 'et', ewe: 'ee', fij: 'fj', tgl: 'fil', fin: 'fi', fra: 'fr',
    fre: 'fr', fry: 'fy', ful: 'ff', glg: 'gl', lug: 'lg', kat: 'ka', geo: 'ka',
    deu: 'de', ger: 'de', ell: 'el', gre: 'el', grn: 'gn', guj: 'gu', hat: 'ht',
    hau: 'ha', heb: 'iw', hin: 'hi', hun: 'hu', isl: 'is', ice: 'is', ibo: 'ig',
    ind: 'id', gle: 'ga', ita: 'it', jpn: 'ja', jav: 'jw', kan: 'kn', kaz: 'kk',
    khm: 'km', kin: 'rw', kor: 'ko', kur: 'ku', kir: 'ky', lao: 'lo', lat: 'la',
    lav: 'lv', lim: 'li', lin: 'ln', lit: 'lt', ltz: 'lb', mkd: 'mk', mac: 'mk',
    mlg: 'mg', msa: 'ms', may: 'ms', mal: 'ml', mlt: 'mt', mri: 'mi', mao: 'mi',
    mar: 'mr', mon: 'mn', mya: 'my', bur: 'my', nbl: 'nr', nep: 'ne', nor: 'no',
    oci: 'oc', ori: 'or', orm: 'om', pus: 'ps', fas: 'fa', per: 'fa', pol: 'pl',
    por: 'pt', pan: 'pa', que: 'qu', ron: 'ro', rum: 'ro', run: 'rn', rus: 'ru',
    smo: 'sm', sag: 'sg', san: 'sa', gla: 'gd', srp: 'sr', sot: 'st', sna: 'sn',
    snd: 'sd', sin: 'si', slk: 'sk', slo: 'sk', slv: 'sl', som: 'so', spa: 'es',
    sun: 'su', swa: 'sw', ssw: 'ss', swe: 'sv', tgk: 'tg', tam: 'ta', tat: 'tt',
    tel: 'te', tha: 'th', tir: 'ti', tso: 'ts', tsn: 'tn', tur: 'tr', tuk: 'tk',
    aka: 'ak', ukr: 'uk', urd: 'ur', uig: 'ug', uzb: 'uz', vie: 'vi', cym: 'cy',
    wel: 'cy', xho: 'xh', yid: 'yi', yor: 'yo', zul: 'zu',
};

/**
 * Resolve a user-entered code to a Google-accepted code + display name.
 * Tries: exact Google code -> known ISO alias -> exact name match -> unresolved.
 */
function resolveLanguageCode(rawCode) {
    const code = rawCode.trim().toLowerCase();

    if (GOOGLE_LANGUAGES[code]) {
        return { raw: code, code, name: GOOGLE_LANGUAGES[code], resolved: true, aliased: false };
    }

    const aliasTarget = LANGUAGE_ALIASES[code];
    if (aliasTarget && GOOGLE_LANGUAGES[aliasTarget]) {
        return { raw: code, code: aliasTarget, name: GOOGLE_LANGUAGES[aliasTarget], resolved: true, aliased: true };
    }

    const byName = LANGUAGE_LIST.find(l => l.name.toLowerCase() === code);
    if (byName) {
        return { raw: code, code: byName.code, name: byName.name, resolved: true, aliased: false };
    }

    return { raw: code, code, name: null, resolved: false, aliased: false };
}

/**
 * Flat, deduped list of {code, name} for search/autocomplete -- one entry
 * per language name, using its canonical (first-listed) code.
 */
const LANGUAGE_LIST = (() => {
    const seenNames = new Set();
    const list = [];
    for (const [code, name] of Object.entries(GOOGLE_LANGUAGES)) {
        if (seenNames.has(name)) continue;
        seenNames.add(name);
        list.push({ code, name });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
})();

/**
 * Search languages by name or code prefix/substring for autocomplete.
 */
function searchLanguages(query, limit = 8) {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const startsWith = [];
    const includes = [];
    for (const lang of LANGUAGE_LIST) {
        const nameLower = lang.name.toLowerCase();
        if (lang.code === q || nameLower === q) continue; // exact match, no need to suggest
        if (nameLower.startsWith(q) || lang.code.startsWith(q)) {
            startsWith.push(lang);
        } else if (nameLower.includes(q)) {
            includes.push(lang);
        }
    }
    return [...startsWith, ...includes].slice(0, limit);
}
