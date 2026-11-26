import {serve}  from "@hono/node-server";
import {createApp} from "./createApp";
import {listOllamaModels, ollama} from "./providers/ollama";

const app = createApp({provider: ollama, listModels: listOllamaModels});

const port = Number(process.env.POrt ?? 3000);
serve({fetch: app.fetch, port});

console.log(`Server running on http://localhost:${port}`);