import {describe, it, expect} from "vitest";
import {chunkText} from "./chunk";

describe('chunkText', () => {
    it('splits text into overlapping chunks', () => {
        expect(chunkText('abcdefghij', 4, 1)).toEqual(['abcd', 'defg', 'ghij']);
    });

    it('returns no chunks for empty text', () => {
        expect(chunkText('')).toEqual([]);
    });
});