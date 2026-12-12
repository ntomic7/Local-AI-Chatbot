import {useState, type ChangeEvent} from "react";
import {type AttachedDocument} from "../../../shared/types.ts";

type Props = {
    attachedDoc: AttachedDocument | null;
    onChange: (doc: AttachedDocument | null) => void;
};
const MAX_CHARS = 100_000;

export default function FileUpload({attachedDoc, onChange}: Props) {
    const [error, setError] = useState("");

    async function handleFile(event: ChangeEvent<HTMLInputElement>) {
        const input = event.target;
        const file = input.files?.[0];
        if(!file) return;

        const content= await file.text();
        input.value = "";

        if(content.length > MAX_CHARS) {
            setError(`File is too long (${content.length} characters, max ${MAX_CHARS})`);
            onChange(null);
            return;
        }
        setError("");
        onChange({name: file.name, content});
    }

    return (
        <div className="attach-bar">
            <label className="attach-button">
                📎 Attach .txt
                <input type="file" className="visually-hidden"
                       accept=".txt,text/plain" onChange={handleFile} />
            </label>

            {attachedDoc && (
                <span className="file-chip">
                <span className="file-name">{attachedDoc.name}</span>
                <button type="button" className="file-remove" aria-label="Remove file"
                        onClick={() => onChange(null)}>✕</button>
            </span>
            )}

            {error && <p className="attach-error" role="alert">{error}</p>}
        </div>
    );
}