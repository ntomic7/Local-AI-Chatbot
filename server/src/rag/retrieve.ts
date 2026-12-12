import {chunkText} from "./chunk";
import {topChunks} from "./similarity";

export type Embed = (texts: string[]) => Promise<number[][]>;

const cache = new Map<string, number[][]>();

export async function findRelevantText(content: string, question: string,
                                       embed: Embed) : Promise<string>{
    if(content.length <= 4000) return content;

    const chunks = chunkText(content);
    let chunkVectors = cache.get(content);
    if(!chunkVectors){
        chunkVectors = await embed(chunks.map((chunk) => `search_document: ${chunk}`));
        cache.set(content, chunkVectors);
    }

    const [queryVector] = await embed([`search_query: ${question}`]);
    return topChunks(chunks, chunkVectors, queryVector).join('\n---\n');
}
