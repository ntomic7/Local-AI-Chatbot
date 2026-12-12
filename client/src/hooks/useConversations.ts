import {useState, useEffect} from "react";
import {loadActiveId, loadConversations, saveConversation, createConversation} from "../lib/conversations.ts";
import type {Conversation, Message, AttachedDocument} from "../../../shared/types.ts";
import{DEFAULT_TITLE, makeTitle} from "../lib/conversations.ts";


export function useConversations() {
    const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
    const [activeId, setActiveId] = useState<string>(() => {
        const saved = loadActiveId();
        return conversations.some((c) => c.id === saved)
            ? saved! : conversations[0].id;
    });

    const activeConversation = conversations.find((c) => c.id === activeId);
    const messages = activeConversation?.messages ?? [];

    useEffect(() => {
        saveConversation(conversations, activeId);
    }, [conversations, activeId]);

    function setMessages(update: (convo: Message[]) => Message[]) {
        setConversations((convo) =>
            convo.map((c) => (c.id === activeId ? { ...c, messages: update(c.messages) } : c)),
        );
    }
    function updateLastMessage(change: (message: Message) => Message) {
        setMessages((all) => [...all.slice(0, -1), change(all[all.length - 1])])
    }
    function addUserMessage(userMessage: Message){
        const placeholder: Message = {role: 'assistant', content: ''};
        // add new message for conversation containing activeId and maybe a title if it doesn't have one already
        setConversations((convo) =>
            convo.map((c) =>
                c.id === activeId ? {...c, title: c.title === DEFAULT_TITLE ? makeTitle(userMessage.content) : c.title,
                    messages: [...c.messages, userMessage, placeholder],} : c,
            ),);
    }

    function renameConversation(id: string, title: string){
        const trimmed = title.trim();
        if(!trimmed) return;

        setConversations((all) =>
            all.map((c) => c.id === id ? {...c, title: trimmed} : c));
    }
    function setAttachment(attachment: AttachedDocument | null){
        setConversations((all) =>
            all.map((c) => c.id === activeId ? {...c, attachment: attachment ?? undefined} : c)
        );
    }

    function handleNewChat(){
        if(messages.length <= 1) return;
        const conversation = createConversation();
        setConversations((convo) => [conversation, ...convo]);
        setActiveId(conversation.id);
    }
    function removeConversation(id: string){
        const cleanConversations = conversations.filter((c) => c.id !== id);

        if(cleanConversations.length <= 0){
            const newConversation = createConversation();
            setConversations([newConversation]);
            setActiveId(newConversation.id);
            return;
        }

        setConversations(cleanConversations);
        if(id === activeId) setActiveId(cleanConversations[0].id);
    }

    return {conversations, activeId, messages, selectConversation: setActiveId, addUserMessage,
        updateLastMessage, handleNewChat, removeConversation, renameConversation,
        attachment: activeConversation?.attachment ?? null, setAttachment,
    };
}