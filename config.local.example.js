// ============================================================
//  CRUX - KONFIGURACJA LOKALNA
//  Skopiuj ten plik jako `config.local.js` i wpisz swój klucz.
//  config.local.js jest dodany do .gitignore (nie trafia do repo).
// ============================================================

window.CRUX_CONFIG = {
  // Klucz API Groq do tłumaczenia importowanych potworów na polski.
  // Bezpłatny klucz: https://console.groq.com/keys
  GROQ_KEY: '',

  // Model: llama-3.1-8b-instant | llama-3.3-70b-versatile | openai/gpt-oss-120b
  GROQ_MODEL: 'llama-3.1-8b-instant'
};
