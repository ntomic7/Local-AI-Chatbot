import type {Message, AttachedDocument} from "../../../shared/types.ts";

export async function fetchModels(): Promise<string[]>{
    const response = await fetch('/api/models');
    if(!response.ok) throw new Error(`Could not fetch models: (${response.status})`);

    const data = (await response.json()) as {models: string[]};
    return data.models;
}

export async function streamChat(messages: Message[], model: string | undefined,
        signal: AbortSignal, onChunk: (chunk: string) => void,
        document?: AttachedDocument): Promise<void> {

    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages, model, document}),
        signal,
    });

    if(!response.ok || !response.body) throw new Error(`Chat request failed (${response.status})`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while(true){
        const {done, value} = await reader.read();
        if(done) break;

        onChunk(decoder.decode(value, {stream: true}));
    }
}