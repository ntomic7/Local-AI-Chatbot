export type Message = {
    role: 'user' | 'assistant' | 'system',
    content: string,
};

export type Provider = {
    name: string,
    generateResponse: (messages: Message[], model: string, signal?: AbortSignal) =>
        AsyncGenerator<string>
};

export type Conversation = {
    id: string,
    title: string,
    messages: Message[],
    attachment?: AttachedDocument;
};

export type AttachedDocument = {
    name: string,
    content: string,
};