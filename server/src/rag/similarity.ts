export function cosineSimilarity(a: number[], b: number[]): number{
    let dot = 0;
    let lengthA = 0;
    let lengthB = 0;

    for(let i = 0; i < a.length; i++){
        dot += a[i] * b[i];
        lengthA += a[i] * a[i];
        lengthB += b[i] * b[i];
    }
    return dot / (Math.sqrt(lengthA) * Math.sqrt(lengthB));
}

export function topChunks(chunks: string[], chunkVectors: number[][],
                          queryVector: number[], count = 3): string[]{
    return chunks.map((text, i) =>
        ({text, score: cosineSimilarity(queryVector, chunkVectors[i])}))
        .sort((a, b) => b.score - a.score)
        .slice(0, count)
        .map((item) => item.text);
}