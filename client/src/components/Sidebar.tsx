import type {Conversation} from "../../../shared/types.ts";
import {useState} from "react";

type SidebarProps = {
    conversations: Conversation[];
    activeId: string;
    isLoading: boolean;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
    onRename: (id:string, title: string) => void;
}


export function Sidebar({conversations, activeId, isLoading, onSelect, onDelete,
                        onRename}: SidebarProps) {
    const [editingId, setEditingId] = useState<string | null>('');
    const [draft, setDraft] = useState('');


    function startEditing(conversation: Conversation) {
        setEditingId(conversation.id);
        setDraft(conversation.title);
    }
    function finishEditing() {
        if(editingId) onRename(editingId, draft);
        setEditingId(null);
    }

    return (
        <aside className="sidebar">
            {conversations.map((c) => (
                <div key={c.id} className="conversation-row">
                    {c.id === editingId ? (
                        <input className="rename-input" value={draft} autoFocus
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {setDraft(e.target.value)}}
                                onBlur={finishEditing}
                                onKeyDown={(e) => {if(e.key === 'Enter') finishEditing()}} />
                    ) : (
                        <button className={`conversation ${c.id === activeId ? 'active' : ''}`}
                                onClick={() => onSelect(c.id)} disabled={isLoading}>{c.title}</button>
                    )}

                    <button className="rename-button" onClick={() => startEditing(c)}
                            disabled={isLoading}>✏️</button>
                    <button className="delete-button" onClick={() => onDelete(c.id)}
                            disabled={isLoading}>🗑️</button>
                </div>
            ))}
        </aside>
    );
}