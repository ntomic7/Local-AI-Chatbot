import ReactMarkdown from "react-markdown";
import type {Message} from "../../../shared/types.ts";
import {useEffect, useRef} from "react";

export type ChatProps = {
    messages: Message[];
    input: string;
    onInputChange: (input: string) => void;
    onSend: () => void;
    onStop: () => void;
    isLoading: boolean;
}


export function Chat({messages, input, onInputChange, onSend, onStop, isLoading}: ChatProps) {

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        bottomRef.current?.scrollIntoView();
    }, [messages]);

    return(
        <div className="chat">
            <div className="messages">
                {messages.map((message, index) => (
                    <div key={index} className={`message ${message.role}`}>
                        {message.role === 'assistant' ? (<ReactMarkdown>{message.content}</ReactMarkdown>)
                            : message.content}
                    </div>
                ))}
                <div ref={bottomRef}></div>
            </div>

            <div className="input-row">
                <input value={input}
                       onChange={(e) => onInputChange(e.target.value)}
                       onKeyDown={(e) => {
                           if (e.key === 'Enter') onSend();
                       }}
                       placeholder="Type a message..."/>
                {isLoading ? <button onClick={onStop}>Stop</button> : <button onClick={onSend}>Send</button>}
            </div>
        </div>
    );
}