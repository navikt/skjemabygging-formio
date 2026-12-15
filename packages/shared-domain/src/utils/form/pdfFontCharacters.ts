// Characters that familie-pdf can render with its font (Source Sans Pro Regular and SemiBold) in a PDF/A document.
// Generated from the font cmap in navikt/familie-pdf (src/main/resources/fonts, commit 04ed642), plus tab, line breaks
// and invisible spaces, zero-width characters and direction marks that iText skips without failing.
// Only XML 1.0 legal control characters (U+0009, U+000A, U+000D) are allowed; U+000B (vertical tab) and other control
// characters break XML 1.0 serialization downstream.
// Any other character makes familie-pdf fail with a PdfAConformanceException.
const pdfFontCharacterRanges = [
  '\\u{0009}-\\u{000A}\\u{000D}\\u{0020}-\\u{007E}\\u{00A0}-\\u{017E}',
  '\\u{0180}\\u{018F}\\u{0192}-\\u{0193}\\u{01A0}-\\u{01A1}\\u{01AF}-\\u{01B0}\\u{01C2}',
  '\\u{01CD}-\\u{01DC}\\u{01E2}-\\u{01E3}\\u{01E6}-\\u{01E7}\\u{01EA}-\\u{01EB}\\u{01F4}-\\u{01F5}',
  '\\u{01F8}-\\u{01F9}\\u{01FC}-\\u{01FD}',
  '\\u{0218}-\\u{021B}\\u{0237}\\u{0243}\\u{0250}-\\u{025C}\\u{025E}-\\u{0268}\\u{026A}',
  '\\u{026C}-\\u{0276}\\u{0278}-\\u{027B}\\u{027D}-\\u{027E}\\u{0280}-\\u{0284}\\u{0288}-\\u{0292}',
  '\\u{0294}-\\u{0295}\\u{0298}-\\u{0299}\\u{029C}-\\u{029D}\\u{029F}\\u{02A1}-\\u{02A2}\\u{02B0}',
  '\\u{02B2}-\\u{02B3}\\u{02B7}-\\u{02B9}\\u{02BB}-\\u{02BC}\\u{02BE}-\\u{02BF}\\u{02C1}',
  '\\u{02C6}-\\u{02CC}\\u{02D0}-\\u{02D1}\\u{02D8}-\\u{02DE}\\u{02E0}-\\u{02E3}',
  '\\u{0300}-\\u{030C}\\u{030F}\\u{0311}-\\u{0313}\\u{0318}-\\u{0320}\\u{0323}-\\u{032A}\\u{032C}',
  '\\u{032E}-\\u{0331}\\u{0334}\\u{0339}-\\u{033D}\\u{0342}\\u{0345}\\u{0361}\\u{0374}-\\u{0375}',
  '\\u{037A}\\u{037E}\\u{0384}-\\u{038A}\\u{038C}\\u{038E}-\\u{03A1}\\u{03A3}-\\u{03CE}',
  '\\u{03D0}-\\u{03D1}\\u{03D5}\\u{03D7}\\u{03D9}\\u{03DB}\\u{03DD}\\u{03E1}',
  '\\u{0400}-\\u{045F}\\u{0462}-\\u{0463}\\u{0472}-\\u{0475}\\u{0490}-\\u{0493}\\u{0496}-\\u{049B}',
  '\\u{04A0}-\\u{04A3}\\u{04AA}-\\u{04AB}\\u{04AE}-\\u{04B3}\\u{04B6}-\\u{04B7}\\u{04BA}-\\u{04BB}',
  '\\u{04C0}-\\u{04C2}\\u{04CF}-\\u{04D1}\\u{04D4}-\\u{04D9}\\u{04E2}-\\u{04E3}\\u{04E6}-\\u{04E9}',
  '\\u{04EE}-\\u{04EF}\\u{04F2}-\\u{04F3}',
  '\\u{1D43}\\u{1D47}-\\u{1D49}\\u{1D4D}\\u{1D4F}-\\u{1D50}\\u{1D52}\\u{1D56}-\\u{1D58}\\u{1D5B}',
  '\\u{1D9C}\\u{1DA0}\\u{1DBB}',
  '\\u{1E06}-\\u{1E07}\\u{1E0C}-\\u{1E0F}\\u{1E16}-\\u{1E17}\\u{1E20}-\\u{1E21}\\u{1E24}-\\u{1E25}',
  '\\u{1E2A}-\\u{1E2B}\\u{1E32}-\\u{1E3B}\\u{1E3E}-\\u{1E49}\\u{1E52}-\\u{1E53}\\u{1E58}-\\u{1E63}',
  '\\u{1E6C}-\\u{1E6F}\\u{1E80}-\\u{1E85}\\u{1E8E}-\\u{1E8F}\\u{1E92}-\\u{1E97}\\u{1E9E}',
  '\\u{1EA0}-\\u{1EF9}',
  '\\u{1F00}-\\u{1F15}\\u{1F18}-\\u{1F1D}\\u{1F20}-\\u{1F45}\\u{1F48}-\\u{1F4D}\\u{1F50}-\\u{1F57}',
  '\\u{1F59}\\u{1F5B}\\u{1F5D}\\u{1F5F}-\\u{1F7D}\\u{1F80}-\\u{1FB4}\\u{1FB6}-\\u{1FC4}',
  '\\u{1FC6}-\\u{1FD3}\\u{1FD6}-\\u{1FDB}\\u{1FDD}-\\u{1FEF}\\u{1FF2}-\\u{1FF4}\\u{1FF6}-\\u{1FFE}',
  '\\u{2002}-\\u{2003}\\u{2007}\\u{2009}\\u{200B}-\\u{200F}\\u{2012}-\\u{2016}\\u{2018}-\\u{201A}',
  '\\u{201C}-\\u{201E}\\u{2020}-\\u{2022}\\u{2026}\\u{202A}-\\u{2030}\\u{2032}-\\u{2033}\\u{2035}',
  '\\u{2039}-\\u{203A}\\u{203C}-\\u{203F}\\u{2044}\\u{2047}-\\u{2049}\\u{2060}\\u{2066}-\\u{2069}',
  '\\u{2070}-\\u{2071}\\u{2074}-\\u{2079}\\u{207D}-\\u{2089}\\u{208D}-\\u{208E}\\u{2094}\\u{20A1}',
  '\\u{20A4}\\u{20A6}-\\u{20A7}\\u{20A9}\\u{20AB}-\\u{20AC}\\u{20AE}\\u{20B1}-\\u{20B2}',
  '\\u{20B4}-\\u{20B5}\\u{20B8}-\\u{20BA}\\u{20BD}',
  '\\u{2113}\\u{2116}-\\u{2117}\\u{2120}\\u{2122}\\u{2126}\\u{212E}\\u{2150}-\\u{215E}\\u{2189}',
  '\\u{2190}-\\u{2193}',
  '\\u{2202}\\u{2206}\\u{220F}\\u{2211}-\\u{2212}\\u{2215}\\u{2219}-\\u{221A}\\u{221E}\\u{222B}',
  '\\u{2248}\\u{2260}\\u{2264}-\\u{2265}',
  '\\u{231C}-\\u{231F}',
  '\\u{25A0}\\u{25B2}-\\u{25B3}\\u{25B6}-\\u{25B7}\\u{25BC}-\\u{25BD}\\u{25C0}-\\u{25C1}\\u{25C6}',
  '\\u{25C9}-\\u{25CA}\\u{25CC}',
  '\\u{2610}-\\u{2611}\\u{266A}',
  '\\u{2713}\\u{2752}\\u{27E6}-\\u{27E7}',
  '\\u{2E22}-\\u{2E25}\\u{2E3A}-\\u{2E3B}',
  '\\u{FB00}-\\u{FB04}',
  '\\u{FEFF}',
  '\\u{1F16A}-\\u{1F16B}',
];

// Combining marks are listed on purpose: each code point is checked on its own, so decomposed text (e + U+0301) passes.
// eslint-disable-next-line no-misleading-character-class
const pdfFontCharactersRegex = new RegExp(`^[${pdfFontCharacterRanges.join('')}]*$`, 'u');

export { pdfFontCharactersRegex };
