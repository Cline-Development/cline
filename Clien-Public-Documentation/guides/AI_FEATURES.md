# AI Features — Clien

Clien supports AI chat, image generation, image analysis, translation, summarization, and text-to-speech.
- **Providers:** Gemini, Groq, Cerebras, OpenRouter, and Navy (tried in configured fallback order).
- **Media & TTS:** Cloudflare Workers AI, Pollinations, Sarvam, RemoveBG.
- **Graceful Fallback:** If a provider key is not configured, Clien skips it and falls back to the next available provider.
