import type {Conversation, Message} from "../../../shared/types.ts";

export const DEFAULT_TITLE = "New chat";
const WELCOME_MESSAGE: Message = {
    role: 'assistant',
    content: "Hi! I'm a local AI assistant running on your own computer. Ask me anything.",
}

export function createConversation(): Conversation{
    return {id: crypto.randomUUID(), title: DEFAULT_TITLE, messages: [WELCOME_MESSAGE]};
}
export function makeTitle(text: string): string{
    return text.length > 30 ? text.slice(0, 30) + '...' : text;
}
export function loadConversations(): Conversation[]{
    try{
        const saved = localStorage.getItem('chat-conversations');
        const parsed = saved ? (JSON.parse(saved) as Conversation[]) : [];
        if(parsed.length > 0) return parsed;
    } catch{}
    return [createConversation()];
}
export function loadActiveId(): string | null{
    try{
        return localStorage.getItem('chat-active-id');
    } catch{
        return null;
    }
}
export function saveConversation(conversations: Conversation[], activeId: string){
    try{
        localStorage.setItem('chat-conversations', JSON.stringify(conversations));
        localStorage.setItem('chat-active-id', activeId);
    } catch (error){
        console.error(error);
    }
}