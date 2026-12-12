import {Message, Provider} from "../../../shared/types";

const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434';
export const ollama: Provider = {
    name: 'ollama',

    async *generateResponse(messages: Message[], model: string, signal?: AbortSignal) {
        const response = await fetch(`${OLLAMA_URL}/api/chat`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({model, messages, stream: true, options:{num_ctx: 8192}}),
            signal,
        });
        if(!response.ok || !response.body)
            throw new Error(`Ollama error: ${response.status}`);

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while(true){
            const {done, value} = await reader.read();
            if(done) break;

            buffer += decoder.decode(value, {stream: true});
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for(const line of lines){
                if(!line.trim()) continue;
                const chunk = JSON.parse(line) as {message: {content: string}};
                if(chunk.message?.content)
                   yield chunk.message.content;
            }
        }
    }
}

export async function listOllamaModels(): Promise<string[]>{
    const response = await fetch(`${OLLAMA_URL}/api/tags`);

    if(!response.ok)
    throw new Error(`Ollama error: ${response.status}`);

    const data = (await response.json()) as {models: {name: string}[]};
    return data.models.map((m) => m.name);
}