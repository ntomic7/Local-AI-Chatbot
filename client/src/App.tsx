import './App.css'
import { useState, useRef } from 'react'
import {Sidebar} from "./components/Sidebar.tsx";
import {Toolbar} from "./components/Toolbar";
import {Chat} from "./components/Chat";
import FileUpload from "./components/FileUpload";
import {streamChat} from "./lib/api.ts";
import {useConversations} from "./hooks/useConversations.ts";
import {useModels} from "./hooks/useModels.ts";
import type { Message, AttachedDocument} from '../../shared/types'

function App() {
    const {conversations, activeId, messages, selectConversation, addUserMessage,
        updateLastMessage, handleNewChat, removeConversation, renameConversation} = useConversations();
    const {models, selectedModel, setSelectedModel} = useModels();

    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [attachedDoc, setAttachedDoc] = useState<AttachedDocument | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    function handleSelect(id: string){
        if (isLoading) return;
        selectConversation(id);
    }
    function handleDelete(id: string){
        if(!window.confirm('Delete this conversation?')) return;
        removeConversation(id);
    }
    function handleStop(){
        abortRef.current?.abort();
    }
    async function handleSend() {
        const text = input.trim();
        if (!text || isLoading) return;

        const userMessage: Message = {role: 'user', content: text};
        const history = [...messages, userMessage];
        addUserMessage(userMessage);

        setInput('');
        setIsLoading(true);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            await streamChat(history, selectedModel || undefined, controller.signal, (chunk) =>
                updateLastMessage((last) =>
                    ({...last, content: last.content + chunk})),
                    attachedDoc ?? undefined,);
        } catch (error) {
            if(error instanceof DOMException && error.name === 'AbortError'){
                updateLastMessage((last) =>
                last.content === '' ? {...last, content: '(stopped)'} : last);
                return;
            }
            console.error(error);
            updateLastMessage(() => ({
                role: 'assistant',
                content: 'Error: could not reach the server',
            }));
        } finally {
            abortRef.current = null;
            setIsLoading(false);
        }
    }

    return (
        <div className="app">
            <Toolbar isLoading={isLoading} models={models}
                     selectedModel={selectedModel} onModelChange={setSelectedModel}
                     onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
                     onNewChat={handleNewChat}/>
            <div className="main">
                {isSidebarOpen && (<Sidebar conversations={conversations}
                                    activeId={activeId} isLoading={isLoading}
                                    onSelect={handleSelect} onDelete={handleDelete}
                                    onRename={renameConversation}/>
                )}
                <div className="chat-column">
                    <FileUpload attachedDoc={attachedDoc} onChange={setAttachedDoc}/>
                    <Chat messages={messages} input={input} onInputChange={setInput}
                          onSend={handleSend} onStop={handleStop} isLoading={isLoading}/>
                </div>
            </div>
        </div>
    );
}

export default App;