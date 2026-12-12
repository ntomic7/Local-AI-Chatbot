import type {Message,Provider, AttachedDocument} from "../../shared/types";
import {streamText} from "hono/streaming";
import {Hono} from 'hono';
import {serve} from "@hono/node-server";

const SYSTEM_PROMPT =   'You are a friendly assistant. ' +
    'Reply in the same language the user writes in.';

export type AppDependencies = {
    provider: Provider;
    listModels: () => Promise<string[]>;
};

export function createApp({provider, listModels}: AppDependencies) {
    const app = new Hono();

    app.get('/', (c) => {
        return c.text('Hello from the chat server!');
    })

    app.get('/api/models', async (c) => {
        try{
            const models = await listModels();
            return c.json({models});
        }catch (error){
            console.error(error);
            return c.json({error: 'Could not reach Ollama'}, 502);
        }
    });

    app.post('/api/chat', async (c) => {
        const body = await c.req.json();
        const messages = body.messages;
        const model = typeof body.model === 'string' ? body.model : 'llama3.2';

        if(!Array.isArray(messages) || messages.length === 0)
            return c.json({error: 'messages must be a non-empty array'}, 400);

        const chatMessages = (messages as Message[]).filter(
            (m) => m.role !== 'system');

        const doc = body.document as AttachedDocument | undefined;
        let systemPrompt = SYSTEM_PROMPT;

        if(typeof doc?.name === 'string' && typeof doc.content === 'string')
            systemPrompt += `\n\nThe user attached a file names "${doc.name}.` +
                `Use it to answer questions about it.\n` +
                `--- FILE START ---\n${doc.content}\n--- FILE END ---`;

        const msgsWithSystemPrompt: Message[] = [{role: 'system',
            content: systemPrompt}, ...chatMessages];

        return streamText(c, async (stream) => {
            const controller = new AbortController();
            stream.onAbort(() => {
                console.log('Client stopped the reply');
                controller.abort();
            });

            try{
                for await(const chunk of provider.generateResponse(
                    msgsWithSystemPrompt, model, controller.signal))
                    await stream.write(chunk);
            } catch (error) {
                if(controller.signal.aborted) return;

                console.error(error);
                await stream.write('\n[Error: could not get a reply from the model]');
            }
        });
    });

    return app;
}