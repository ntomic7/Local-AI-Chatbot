import {useState, type ChangeEvent, type DragEvent, useEffect} from "react";
import {type AttachedDocument} from "../../../shared/types.ts";
import {readFileText} from "../lib/readFile.ts";

type Props = {
    attachedDoc: AttachedDocument | null;
    onChange: (doc: AttachedDocument | null) => void;
};
const MAX_CHARS = 100_000;

export default function FileUpload({attachedDoc, onChange}: Props) {
    const [error, setError] = useState("");
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        function handleDragEnter(event: globalThis.DragEvent){
            if (event.dataTransfer?.types.includes("Files")) setIsDragging(true);
        }

        window.addEventListener("dragenter", handleDragEnter);
        return () => window.removeEventListener("dragenter", handleDragEnter);
    }, []);

    async function processFile(file: File){
        if (!/\.(txt|pdf)$/i.test(file.name)) {
            setError("Only .txt and .pdf files are supported.");
            return;
        }

        let content: string;
        try{
            content = await readFileText(file);
        } catch (err){
            console.error(err);
            setError("Could not read this file.");
            return;
        }
        if(!content.trim()){
            setError("No text found. Scanned PDFs aren't supported.");
            onChange(null);
            return;
        }
        if (content.length > MAX_CHARS) {
            setError(`File is too long (${content.length} characters, max ${MAX_CHARS}).`);
            onChange(null);
            return;
        }

        setError("");
        onChange({name: file.name, content});
    }

    function handleInput(event: ChangeEvent<HTMLInputElement>){
        const file = event.target.files?.[0];
        event.target.value = "";
        if(file) processFile(file);
    }
    function handleDragOver(event: DragEvent){
        event.preventDefault();
        setIsDragging(true);
    }
    function handleDrop(event: DragEvent){
        event.preventDefault();
        setIsDragging(false);
        const file = event.dataTransfer?.files[0];
        if(file) processFile(file);
    }

    return (
        <div className="attach-bar">
            <label className="attach-button">
                📎 Attach file
                <input type="file" className="visually-hidden"
                       accept=".txt,.pdf,text/plain,application/pdf"
                       onChange={handleInput} />
            </label>

            {isDragging && (
                <div className="drop-overlay"
                     onDragOver={handleDragOver}
                     onDragLeave={() => setIsDragging(false)}
                     onDrop={handleDrop}>
                    <div className="drop-box">
                        <strong>Drop file here</strong>
                        <span>.txt or .pdf</span>
                    </div>
                </div>
            )}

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