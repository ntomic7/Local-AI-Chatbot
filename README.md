# Local AI Chat

![CI](https://github.com/ntomic7/Local-AI-Chatbot/actions/workflows/ci.yml/badge.svg)

A ChatGPT-style chat app that runs entirely on your own computer. 
Language models run locally through Ollama, so there are no API keys and no cloud costs.

![Attaching a PDF and asking a question about it](docs/demo.gif)

## Features

- Replies stream in word by word while the model is writing
- The bot remembers the whole conversation
- Several saved conversations in a collapsible sidebar, with rename and delete
- Model picker that lists the models installed in Ollama
- Everything is saved in the browser and survives a refresh, with a New chat button
- System prompt kept on the server, so visitors can't override it
- Error messages in the chat when the server or the model can't be reached

## Tech stack

- **Client:** React, TypeScript, Vite, react-markdown
- **Server:** Node.js, TypeScript, Hono
- **Models:** Ollama (for example Llama 3.2)
- **Tests:** Vitest
- **Packaging:** Docker Compose (nginx serves the built client)

## Chat with a document

Attach a `.txt` or `.pdf` file and ask questions about it.

Pull the embedding model first:

```
ollama pull nomic-embed-text
```

**How it works:** short files are sent to the model whole. Longer files are
split into overlapping chunks, and only the chunks closest to your question
are sent (RAG).

**Limitations:**
- Only `.txt` and `.pdf` files, up to 100,000 characters
- Scanned PDFs aren't supported, as they contain no text
- Summarizing a whole long file works poorly, as only 3 chunks are used
- Embeddings are cached in memory until the server restarts


## Run it locally

You need [Node.js](https://nodejs.org) (developed with Node 24) and [Ollama](https://ollama.com).

Download a model:

```bash
ollama pull llama3.2
```

Start the server (port 3000):

```bash
cd server
npm install
npm run dev
```

Start the client in a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the address that Vite prints (usually http://localhost:5173). The model picker shows every model you have installed in Ollama, so you can pull more (for example `ollama pull llama3.2:1b`) and select them from the dropdown.

## Run it with Docker

You need Docker Desktop and Ollama running on your computer. Ollama is not part of the containers: the server container reaches the Ollama on your machine.

```bash
ollama pull llama3.2
docker compose up --build
```

Then open http://localhost:8080.

The client is built into static files and served by nginx, which also forwards `/api` requests to the server container. On Linux, Ollama must listen on all interfaces for the container to reach it (set `OLLAMA_HOST=0.0.0.0` before starting it). The server reads the Ollama address from the `OLLAMA_URL` environment variable, set in `docker-compose.yml`.

## Tests

```bash
cd server
npm test
```

The tests cover how the Ollama stream is read (lines and characters split between network pieces, error status, the request that is sent) and the API routes, using a fake provider so that no real model is needed.

## Project structure

```
server/  Hono API (chat route, model list) and the providers folder
client/  React app (chat window, model picker, saved chat)
docs/    Screenshot
shared/  Message and provider types 
```

## Design notes

- **Thin server:** the browser never talks to Ollama directly. The server adds the 
    system prompt, forwards the conversation, and relays the reply, so a secret key
    or a different model service can be added without touching the browser code.
- **Providers:** each model service sits behind a small `Provider` interface
    (`server/src/providers`). A provider is an async generator that yields pieces 
    of reply text, so the chat route doesn't know what format the service uses. 
    Ollama sends JSON lines, and the route only ever sees plain text.
- **Testable routes:** `createApp` receives its provider and its model list 
    function as arguments, so tests can pass in fakes and call the routes in memory, 
    without a port or a real model.
- **Streaming:** Ollama's reply is read as a stream, split into lines, and parsed 
    one line at a time. A buffer handles lines and multi-byte characters that 
    arrive cut in half. The browser reads the relayed text with a stream reader 
    and appends each piece to the last message.
- **Stopping:** the Stop button aborts the browser's request. The server notices 
    the closed connection and aborts its request to Ollama, so the model stops 
    generating instead of finishing a reply nobody will read.
- **Memory:** the server keeps no state. The browser sends the whole conversation 
    with every request, which is also what lets the model answer follow-up questions.
- **System prompt:** it is added on the server, and any `system` message sent by 
    the browser is dropped, so only the server decides the rules.
- **Client structure:** components only draw the interface, hooks hold the state 
    logic (`useConversations`, `useModels`), and the `lib` folder has plain functions 
    for storage and for talking to the server, which keeps them easy to test.
- **Proxying:** in development Vite forwards `/api` to the server, and in Docker 
    nginx does the same with response buffering turned off, so streaming still works. 
    In both cases the browser talks to a single origin and no CORS setup is needed.
- **Saved chats:** the conversations are stored as JSON in the browser's localStorage, 
    and reading them is wrapped in a `try`/`catch` so broken or blocked storage falls back to a new chat.

## Known limitations

- **Needs Ollama on your computer:** the models run locally, so the app can't be 
    hosted as a live demo, and the people who try it must install Ollama and download a model first.
- **Small models:** local models are much less capable than cloud models, and the 
    smallest ones give short and sometimes wrong answers.
- **Not ready for the internet:** there is no login and no rate limiting, so it 
    is meant for local use.
- **Chats live in one browser:** the conversations are stored in localStorage, 
    so they don't follow you to another browser or device.
- **No trimming of long chats:** the whole history is sent each time, so a very 
    long conversation can exceed the model's context window.
- **Fixed defaults:** the system prompt and the default model are written in the server code.
- **No client tests:** only the server is tested so far.