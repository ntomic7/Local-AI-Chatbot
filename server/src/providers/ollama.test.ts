import { describe, it, expect, vi, afterEach } from 'vitest'
import { ollama } from './ollama.js'

function streamFrom(parts: (string | Uint8Array)[]): ReadableStream<Uint8Array> {
    const encoder = new TextEncoder()
    return new ReadableStream({
        start(controller) {
            for (const part of parts) {
                controller.enqueue(typeof part === 'string' ? encoder.encode(part) : part)
            }
            controller.close()
        },
    })
}

function mockFetch(body: ReadableStream<Uint8Array>, status = 200) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
}

async function collect(generator: AsyncGenerator<string>): Promise<string[]> {
    const chunks: string[] = []
    for await (const chunk of generator) {
        chunks.push(chunk)
    }
    return chunks
}

const messages = [{ role: 'user' as const, content: 'Hi' }]

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('ollama.chat', () => {
    it('yields the text of each line', async () => {
        mockFetch(
            streamFrom([
                '{"message":{"content":"Hel"},"done":false}\n',
                '{"message":{"content":"lo"},"done":false}\n',
                '{"message":{"content":""},"done":true}\n',
            ]),
        )

        const chunks = await collect(ollama.generateResponse(messages, 'llama3.2'))

        expect(chunks).toEqual(['Hel', 'lo'])
    })

    it('handles a line split between two network pieces', async () => {
        mockFetch(streamFrom(['{"message":{"content":"He', 'llo"},"done":false}\n']))

        const chunks = await collect(ollama.generateResponse(messages, 'llama3.2'))

        expect(chunks).toEqual(['Hello'])
    })

    it('handles several lines arriving in one piece', async () => {
        mockFetch(streamFrom(['{"message":{"content":"A"}}\n{"message":{"content":"B"}}\n']))

        const chunks = await collect(ollama.generateResponse(messages, 'llama3.2'))

        expect(chunks).toEqual(['A', 'B'])
    })

    it('does not break a character that is split between two pieces', async () => {
        const bytes = new TextEncoder().encode('{"message":{"content":"é"},"done":false}\n')
        const splitAt = bytes.indexOf(0xc3) + 1
        mockFetch(streamFrom([bytes.slice(0, splitAt), bytes.slice(splitAt)]))

        const chunks = await collect(ollama.generateResponse(messages, 'llama3.2'))

        expect(chunks).toEqual(['é'])
    })

    it('sends the model and the messages to Ollama', async () => {
        const fetchMock = mockFetch(streamFrom([]))

        await collect(ollama.generateResponse(messages, 'llama3.2:1b'))

        const [url, options] = fetchMock.mock.calls[0]
        const body = JSON.parse(options.body)
        expect(url).toBe('http://localhost:11434/api/chat')
        expect(body.model).toBe('llama3.2:1b')
        expect(body.messages).toEqual(messages)
        expect(body.stream).toBe(true)
    })

    it('throws when Ollama answers with an error status', async () => {
        mockFetch(streamFrom([]), 500)

        await expect(collect(ollama.generateResponse(messages, 'llama3.2'))).rejects.toThrow('Ollama error: 500')
    })
})