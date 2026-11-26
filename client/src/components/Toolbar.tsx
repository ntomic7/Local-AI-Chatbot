
type ToolbarProps = {
    isLoading: boolean;
    models: string[];
    selectedModel: string;
    onModelChange: (model: string) => void;
    onToggleSidebar: () => void;
    onNewChat: () => void;
}

export function Toolbar({isLoading, models, selectedModel, onModelChange,
                            onToggleSidebar, onNewChat, }: ToolbarProps) {
    return (
        <div className="toolbar">
            <button onClick={() => onToggleSidebar()}>☰</button>
            <select value={selectedModel}
                    onChange={(e) =>
                        onModelChange(e.target.value)}>
                {models.map((m) => (<option key={m} value={m}>{m}</option>))}
            </select>
            <button onClick={onNewChat} disabled={isLoading}>New Chat</button>
        </div>
    );
}