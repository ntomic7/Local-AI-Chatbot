export function chunkText(text:string, size=1000, overlap=200): string[]{
    if(overlap >= size) throw new Error('overlap must be smaller than size');

    const chunks: string[] = [];

    for(let start=0; start < text.length; start += size - overlap) {
        chunks.push(text.slice(start, start + size));
        if(start + size >= text.length) break;
    }
    return chunks;
}