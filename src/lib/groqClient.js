const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function invokeLLM({ prompt, model = 'llama-3.3-70b-versatile', temperature = 0.7, maxTokens = 512 }) {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) {
        console.warn('GROQ API key not set');
        return 'AI assistant is not configured. Please set VITE_GROQ_API_KEY in your .env file.';
    }

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: prompt }],
                temperature,
                max_tokens: maxTokens,
            }),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            console.error('GROQ API error:', err);
            return 'Sorry, I could not process your request right now. Please try again later.';
        }

        const data = await response.json();
        return data.choices?.[0]?.message?.content?.trim() || 'No response generated.';
    } catch (error) {
        console.error('GROQ fetch error:', error);
        return 'Sorry, there was a network error. Please check your connection and try again.';
    }
}
