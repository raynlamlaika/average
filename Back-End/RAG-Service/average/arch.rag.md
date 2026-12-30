# RAG Service Architecture (average)

This document describes the architecture for the `RAG-Service` (Python) and how it talks with the `DataStream` side of the backend. It is designed for small, safe local testing on open data (GitHub commits/PRs, blog posts, and other allowed open platforms) with strict limits to avoid crashing the machine.

## 1) Main design, tools, and setup

```mermaid
flowchart TB
    %% STYLE
    classDef svc fill:#e8f4ff,stroke:#2b6cb0,stroke-width:1.5px,color:#1a365d;
    classDef store fill:#f0fff4,stroke:#2f855a,stroke-width:1.5px,color:#22543d;
    classDef ext fill:#fffaf0,stroke:#c05621,stroke-width:1.5px,color:#7b341e;
    classDef user fill:#faf5ff,stroke:#6b46c1,stroke-width:1.5px,color:#44337a;
    classDef note fill:#f7fafc,stroke:#718096,stroke-dasharray: 4 2,color:#2d3748;

    subgraph SETUP["Setup (Python, local-first)"]
        S1["1. Python 3.11+ venv<br/>pip install fastapi uvicorn httpx feedparser pydantic<br/>chromadb sentence-transformers langchain-text-splitters<br/>python-dotenv beautifulsoup4"]
        S2["2. .env config<br/>GITHUB_TOKEN=optional<br/>MAX_ITEMS_PER_SOURCE=20<br/>MAX_CHARS_PER_DOC=20000<br/>CHUNK_SIZE=800 CHUNK_OVERLAP=120<br/>EMBED_BATCH_SIZE=32 TOP_K=5"]
        S3["3. Run services<br/>uvicorn datastream.main:app --port 8001<br/>uvicorn rag.main:app --port 8002<br/>Optional LLM: ollama run phi3:mini"]
        S1 --> S2 --> S3
    end

    U["User / Frontend (React+Vite)<br/>Selects allowed open-data sources + question"]:::user

    subgraph INPUT["Example input (small test categorization)"]
        I1["source_type: github_commits<br/>repo: owner/name<br/>limit: 10"]
        I2["source_type: github_prs<br/>repo: owner/name<br/>state: open|merged<br/>limit: 10"]
        I3["source_type: blog_posts<br/>platform: medium|devto|rss<br/>url/feed: ...<br/>limit: 5"]
        I4["source_type: open_data<br/>platform: HackerNews/GitHub README<br/>query/topic: ...<br/>limit: 10"]
    end

    DS["DataStream Service (Python FastAPI, :8001)<br/>Responsibilities: fetch allowed data only,<br/>normalize, chunk, embed, store"]:::svc
    RG["RAG Service (Python FastAPI, :8002)<br/>Responsibilities: embed question,<br/>retrieve chunks, build prompt, answer"]:::svc

    VS[("Shared Vector Store (local)<br/>ChromaDB persistent dir: ./data/chroma<br/>Collections: docs_chunks<br/>Metadata: source,id,url,date,type")]:::store
    META[("Metadata/Doc Store (local)<br/>SQLite ./data/docs.db or JSONL<br/>raw docs + ingest status + dedupe hash")]:::store

    subgraph EXT["Allowed free/open platforms (user-selected only)"]
        GH["GitHub REST API<br/>/repos/{owner}/{repo}/commits<br/>/repos/{owner}/{repo}/pulls"]:::ext
        MD["Medium / Dev.to / RSS<br/>public RSS feed or public API"]:::ext
        OD["Other open data<br/>Hacker News Algolia API<br/>public README/raw docs"]:::ext
    end

    LLM["LLM Runtime<br/>Ollama local small model (phi3/llama3.2:3b)<br/>or optional API adapter"]:::svc

    U -->|"HTTP POST /ingest<br/>JSON: {sources:[...], limits:{...}}"| DS
    U -->|"HTTP POST /ask<br/>JSON: {question, source_filter, top_k}"| RG
    RG -->|"HTTP JSON response<br/>{answer, citations:[source,id,url], used_chunks}"| U

    DS -->|"HTTPS GET (rate-limited, paginated)"| GH
    DS -->|"HTTPS GET (feed/public endpoint)"| MD
    DS -->|"HTTPS GET (public API)"| OD

    DS -->|"upsert chunks + embeddings"| VS
    DS -->|"save raw/normalized docs + hash"| META
    DS -->|"HTTP JSON status<br/>{ingested_count, skipped, errors}"| U

    RG -->|"similarity search (top_k)"| VS
    RG -->|"optional: fetch doc metadata"| META
    RG -->|"prompt + context chunks"| LLM
    LLM -->|"grounded answer"| RG

    NOTE["Architecture to learn: Modular 2-service backend (Python)<br/>Communication: REST/HTTP JSON (sync) + shared storage (async decoupling)<br/>Pattern: Ingestion pipeline + RAG query pipeline<br/>Keep services separate: DataStream owns ingestion, RAG owns retrieval/answering"]:::note
    NOTE --- DS
    NOTE --- RG
```

### Communication (how services talk)
- **Frontend -> DataStream**: `POST /ingest` with user-selected allowed sources and limits.
- **Frontend -> RAG**: `POST /ask` with the question and optional filters (`source`, `type`, `top_k`).
- **DataStream <-> RAG**: decoupled through **shared storage** (ChromaDB + SQLite/JSONL metadata). This keeps the RAG service simple and avoids tight coupling.
- **Internal calls (optional later)**: RAG can call DataStream over HTTP if you want an "ingest then ask" workflow in one request.

### Suggested tech stack (Python)
- **API**: FastAPI + Uvicorn + Pydantic
- **Fetching**: httpx (async), feedparser (RSS/Medium/Dev.to feeds), BeautifulSoup4 (cleanup)
- **Chunking**: langchain-text-splitters (`RecursiveCharacterTextSplitter`)
- **Embeddings (local, light)**: `sentence-transformers` with `all-MiniLM-L6-v2`
- **Vector DB (local, persistent)**: ChromaDB (disk-backed)
- **Metadata/dedupe**: SQLite (or JSONL for very small tests)
- **LLM**: Ollama local small model (`phi3:mini` or `llama3.2:3b`) for low resource usage

## 2) Pipelines, chunking/limits (anti-crash), and response flow

```mermaid
flowchart TB
    classDef safe fill:#fff5f5,stroke:#c53030,stroke-width:1.5px,color:#742a2a;
    classDef step fill:#ebf8ff,stroke:#3182ce,stroke-width:1px,color:#2a4365;
    classDef out fill:#f0fff4,stroke:#38a169,stroke-width:1.5px,color:#22543d;

    subgraph INGEST["DataStream Service — Ingestion pipeline (POST /ingest)"]
        A1["1. Validate input<br/>allowlist source types only<br/>reject unknown domains/fields"]:::step
        A2["2. Apply hard limits (anti-crash)<br/>max_sources=4, max_items_per_source=20<br/>max_total_docs=50, max_chars_per_doc=20000<br/>request timeout=10s, max retries=2"]:::safe
        A3["3. Fetch incrementally (not all-at-once)<br/>paginate page-by-page; stream/process per item<br/>GitHub: per_page=10; RSS: parse top N entries<br/>sleep/backoff on rate limit"]:::safe
        A4["4. Normalize to common schema<br/>{id, source, type, title, text, url, date}<br/>trim boilerplate, strip HTML"]:::step
        A5["5. Dedupe & skip<br/>hash(id+content); skip if already ingested<br/>skip empty/too-short docs"]:::safe
        A6["6. Chunk (memory-safe)<br/>RecursiveCharacterTextSplitter<br/>chunk_size=800, overlap=120<br/>keep metadata on each chunk"]:::safe
        A7["7. Embed in batches<br/>model: all-MiniLM-L6-v2 (small, local)<br/>EMBED_BATCH_SIZE=32<br/>process batch -> write -> free memory"]:::safe
        A8["8. Upsert to ChromaDB + save metadata to SQLite<br/>persist to disk (no full in-memory index)"]:::step
        A9["9. Return ingest report<br/>{received, ingested, skipped_duplicates, failed, sources}"]:::out
        A1 --> A2 --> A3 --> A4 --> A5 --> A6 --> A7 --> A8 --> A9
    end

    subgraph QUERY["RAG Service — Query pipeline (POST /ask)"]
        B1["1. Validate question<br/>non-empty, max length, sanitize"]:::step
        B2["2. Embed question<br/>same embedding model as ingestion"]:::step
        B3["3. Retrieve top_k chunks (k=5 default, max 10)<br/>filter by source/type/date if provided<br/>from ChromaDB (disk-backed)"]:::safe
        B4["4. Build grounded prompt<br/>system: answer ONLY from context<br/>context: retrieved chunks + citations<br/>user question"]:::step
        B5["5. Generate answer<br/>Ollama small model (local)<br/>low context window, max_tokens limit"]:::safe
        B6["6. Post-process response<br/>attach citations (source, url, id)<br/>if no relevant chunks -> say 'not found in provided data'"]:::step
        B7["7. Return response<br/>{answer, citations, used_sources, confidence_note}"]:::out
        B1 --> B2 --> B3 --> B4 --> B5 --> B6 --> B7
    end

    subgraph EXAMPLE["Example test run"]
        E1["Input: ingest 10 commits + 5 PRs from 1 GitHub repo + 5 Dev.to posts<br/>Question: 'What recent changes were made and what do blog posts say about them?'"]:::step
        E2["Output: grounded summary with citations to commit SHA / PR # / post URL"]:::out
        E1 --> E2
    end

    A9 -.->|"data ready in shared store"| B3
```

## 3) Anti-crash / safe-ingestion rules (important)

- **Never scrape everything.** Only fetch what the user selected and only from an allowlist of domains/APIs.
- **Hard caps:** `MAX_SOURCES`, `MAX_ITEMS_PER_SOURCE`, `MAX_TOTAL_DOCS`, `MAX_CHARS_PER_DOC`.
- **Incremental processing:** fetch one page/item -> normalize -> chunk -> embed -> write -> release memory. Do not load the full dataset into RAM.
- **Batch embeddings:** small batch size (e.g., 16-32) and a small local model (`all-MiniLM-L6-v2`).
- **Deduplication:** hash by stable ID/content before embedding to avoid repeated work.
- **Timeouts & backoff:** HTTP timeouts, limited retries, and sleep on rate limits (especially GitHub).
- **Disk-backed stores:** ChromaDB persisted to disk + SQLite for metadata, so data survives restarts and memory stays bounded.
- **Small LLM context:** low `top_k` (3-5), chunk size ~800 chars, and a small local model via Ollama.

## 4) Example input contract (for testing)

```json
{
  "sources": [
    { "source_type": "github_commits", "repo": "owner/name", "limit": 10 },
    { "source_type": "github_prs", "repo": "owner/name", "state": "open", "limit": 5 },
    { "source_type": "blog_posts", "platform": "devto", "query": "fastapi rag", "limit": 5 }
  ],
  "limits": {
    "max_items_per_source": 20,
    "max_total_docs": 50,
    "max_chars_per_doc": 20000
  }
}
```

Example question:

```json
{
  "question": "Summarize recent repo changes and related blog posts.",
  "source_filter": { "repo": "owner/name" },
  "top_k": 5
}
```

## 5) What to learn to implement this

- **FastAPI service design** (routes, Pydantic schemas, dependency/config management)
- **HTTP ingestion patterns** (pagination, rate limiting, retries, timeouts)
- **Text processing** (cleaning/normalization, chunking strategies, metadata)
- **Embeddings + vector search** (sentence-transformers, ChromaDB collections/filters)
- **RAG fundamentals** (retrieval, prompt grounding, citations, "answer only from context")
- **Operational safety** (limits, batching, streaming/incremental pipelines, observability/logging)
