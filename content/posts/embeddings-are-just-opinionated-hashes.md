---
title: Embeddings are just opinionated hashes
description: Chunking, pgvector, and the eval set that told me my retrieval was broken. Notes from building a small RAG pipeline by hand.
date: 2026-11-02
tags:
  - ai
  - data
  - python
---

An embedding model takes text and returns a list of floats. Texts with similar meaning get similar lists, and that is basically all it promises. People wrap this in a lot of vocabulary. Underneath, it is a hash function with opinions about language, learned from more text than you will ever read.

I built a small retrieval pipeline over my own notes to learn where the real work is. Short answer: the model was the easy part. The other ninety percent was splitting text sensibly, storing it somewhere queryable, and building a way to tell whether any of it worked.

## Chunking decides your ceiling

My first attempt embedded whole documents. A note about database indexing that also mentioned a holiday in Da Nang became one vector somewhere between the two topics, near neither. Retrieval returned it for queries about Vietnam, never for queries about B-trees. Whole-document embeddings average away exactly the detail you later ask about.

Splitting into chunks of roughly 400 tokens with a small overlap fixed most of it. The overlap matters more than the frameworks admit. A paragraph split in half loses its subject on both sides, and the embedding of the second half has no idea what "it" refers to. I used about 15% overlap — enough that a sentence broken across a boundary still appears whole in one chunk or the other.

The chunker I settled on is not fancy, and that is deliberate. Split on headings first, then on paragraph boundaries, then hard-split anything still too long. Structure that authors already wrote beats structure a splitter invents. My notes have headings because I wrote them for humans; those headings turned out to be the best topical boundaries I had. Each chunk also stores its heading path (note title, then section titles), and the heading text gets prepended to the chunk before embedding. A paragraph about "the second approach" embeds very differently once the model can see which approach, in which document, it belongs to.

Two token budgets taught me the limits. Go much above 500 tokens per chunk and unrelated ideas start sharing a vector again. Go below 150 and chunks lose the context that makes them matchable — a lone sentence like "this also applies to the second case" matches everything and nothing. Around 300 to 500 tokens, with overlap, was the range where retrieval stopped surprising me.

## Postgres was enough

I stored vectors in Postgres with pgvector next to the chunks they came from. No separate vector database, no second service to operate. At my scale — a few tens of thousands of chunks — an HNSW index answers in milliseconds, and the backup story is already solved because it is the same database I back up anyway.

```python
def search(question: str, limit: int = 5):
    vec = embed(question)
    return db.execute(
        """
        SELECT chunk, 1 - (embedding <=> %s) AS score
        FROM chunks
        ORDER BY embedding <=> %s
        LIMIT %s
        """,
        (vec, vec, limit),
    ).fetchall()
```

The `<=>` operator is cosine distance. Ordering by it gives nearest neighbours first. The whole retrieval layer is that query. If your data outgrows Postgres, you will know, and the query you wrote still describes what you need.

The first real improvement came from admitting that pure vector search has a blind spot: exact terms. A question containing a rare identifier, a function name, or a product name should not have to hope the embedding model noticed it. I added a Postgres full-text column (`tsvector` over the chunk text) and combined both rankings — vector similarity for meaning, keyword match for the literal strings. The combination is unglamorous SQL with a weighted blend, and it fixed the embarrassing failures where the right chunk existed, matched every keyword in the question, and still ranked below a chunk that merely talked about the same topic.

Index choice mattered at a different layer. For a corpus this size, exact search is almost free and an approximate index mostly buys you recall problems. I only switched `chunks` to an HNSW index when a lateral join against a second table made sequential scans the bottleneck, and even then the tuning knob that mattered was `ef_search` at query time, not building ever-fancier indexes. This is the recurring lesson of the whole project: the vector database is rarely the hard part. The text you feed it is.

## The eval set caught what demos hide

Demos lie by selection. I typed questions I already knew the answers to, got good results, and felt done. Then I wrote down twenty questions a real user might ask, including ones whose answers were split across two notes or phrased in words the note never uses. Retrieval failed about a third of them. Usually the right chunk existed and ranked fourth or fifth, just below the cut-off.

So I turned those twenty questions into a small eval harness. Each entry has the question and the chunk (or note) that should answer it. The harness measures recall at 5: how often an acceptable chunk appears in the top five results. It is ten lines of Python and it changed how I worked. Every change to chunking, ranking, or the embedding model became a before-and-after number instead of a vibe.

The failures fell into three buckets, and each had a different fix. Chunks cut at the wrong boundary needed the overlap and heading-context changes described above. Vocabulary gaps — the question says "car", the note says "vehicle" — mostly fixed themselves once I understood that was the embedding model's one real job. And plain ranking losses, where the right chunk sat at rank six, responded to retrieval depth: fetch twenty candidates, then let a cheap second pass (in my case, keyword score plus similarity, no extra model call) pick the final five. Raising the cut-off from 5 to 20 candidates cost nothing measurable at my scale and recovered most of the near-misses.

That failure analysis is useful information in a way demos never are. It told me two of my chunk boundaries were cutting exactly the wrong paragraphs, which no framework upgrade would have told me. Twenty honest questions did.

## Where the model actually earns its keep

Embeddings earn their keep in exactly one place. They bridge vocabulary gaps, where the question says "car" and the note says "vehicle". Everything else — the splitting, the indexing, the ranking, the evaluation — is ordinary engineering that you could debug with ordinary tools if the magic layer did not distract you. Treat the embedding model as a dependency with quirks, not as the product. Your product is the questions it can answer afterwards, and you will only know those answers if you wrote twenty of them down before you tuned anything.
