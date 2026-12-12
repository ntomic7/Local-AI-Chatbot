import {describe, it, expect, vi} from 'vitest';
import {findRelevantText} from './retrieve';

describe('findRelevantText', () => {
    it('embeds the chunks only once', async () => {
        const fakeEmbed = vi.fn(async (texts: string[]) => texts.map(() => [1, 0]));
        const content = 'a'.repeat(5000);

        await findRelevantText(content, 'first', fakeEmbed);
        await findRelevantText(content, 'second', fakeEmbed);

        expect(fakeEmbed).toHaveBeenCalledTimes(3);
    });
});