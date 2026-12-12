import {chunkText} from "./chunk";
import {topChunks} from "./similarity";

export type Embed = (texts: string[]) => Promise<number[][]>;

export async function findRelevantText(content: string, question: string,
                                       embed: Embed) : Promise<string>{
    if(content.length <= 4000) return content;

    const chunks = chunkText(content);
    const vectors = await embed([
        ...chunks.map((chunk) => `search_document: ${chunk}`),
        `search_query: ${question}`,
    ]);

    const queryVector = vectors[vectors.length - 1];
    return topChunks(chunks, vectors.slice(0, -1), queryVector).join('\n---\n');
}
