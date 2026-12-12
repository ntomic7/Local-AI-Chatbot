import {useState, type ChangeEvent} from "react";
import {type AttachedDocument} from "../../../shared/types.ts";
import {readFileText} from "../lib/readFile.ts";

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

        input.value = "";
        let content: string;

        try{
            content = await readFileText(file);
        }catch(err){
            console.log(err);
            setError("Could not read this file");
            return;
        }

        if(!content.trim()){
            setError("No text found. Scanned PDFs aren't supported");
        }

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
                📎 Attach
                <input type="file" className="visually-hidden"
                       accept=".txt,.pdf,text/plain,application/pdf" onChange={handleFile} />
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