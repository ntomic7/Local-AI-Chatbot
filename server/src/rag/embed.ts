const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434';
const EMBED_MODEL = 'nomic-embed-text';

export async function embed(texts: string[]): Promise<number[][]>{
    const response = await fetch(`${OLLAMA_URL}/api/embed`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({model: EMBED_MODEL, input: texts}),
    });

    if(!response.ok) throw new Error(`Embedding request failed (${response.status})`);

    const data = (await response.json()) as {embeddings: number[][]};
    return data.embeddings;
}