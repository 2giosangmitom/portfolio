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

I built a small retrieval pipeline over my own notes to see where the work was. The model was the easy part. Most of my time went into splitting text, storing it, and checking whether retrieval worked.

## Chunking decides your ceiling

My first attempt embedded whole documents. A note about database indexing that also mentioned a holiday in Da Nang became one vector somewhere between the two topics, near neither. Retrieval returned it for queries about Vietnam, never for queries about B-trees. Whole-document embeddings average away exactly the detail you later ask about.

Splitting into chunks of roughly 400 tokens with a small overlap fixed most of it. The overlap matters more than the frameworks admit. A paragraph split in half loses its subject on both sides, and the embedding of the second half has no idea what "it" refers to. I used about 15% overlap — enough that a sentence broken across a boundary still appears whole in one chunk or the other.

I kept the chunker simple: split on headings first, then paragraph boundaries, then hard-split anything still too long. Structure that authors already wrote beats structure a splitter invents. My notes have headings because I wrote them for humans; those headings turned out to be the best topical boundaries I had. Each chunk also stores its heading path (note title, then section titles), and the heading text gets prepended to the chunk before embedding. A paragraph about "the second approach" embeds very differently once the model can see which approach, in which document, it belongs to.

I tested chunk sizes at both ends. Above 500 tokens, unrelated ideas started sharing a vector. Below 150, chunks lost the context that helps retrieval; a sentence like "this also applies to the second case" matched everything and nothing. With overlap, 300 to 500 tokens worked best for my notes.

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

The first improvement came from adding exact-term search alongside vector search. A question containing a rare identifier, a function name, or a product name should not have to hope the embedding model noticed it. I added a Postgres full-text column (`tsvector` over the chunk text) and combined both rankings — vector similarity for meaning, keyword match for the literal strings. The combination is unglamorous SQL with a weighted blend, and it fixed the embarrassing failures where the right chunk existed, matched every keyword in the question, and still ranked below a chunk that merely talked about the same topic.

Index choice mattered at a different layer. For a corpus this size, exact search is almost free and an approximate index mostly buys you recall problems. I switched `chunks` to an HNSW index only when a lateral join against a second table made sequential scans the bottleneck. Even then, the useful tuning knob was `ef_search` at query time, not a fancier index. For this project, preparing the text mattered more than choosing a vector database.

## The eval set caught what demos hide

Demos lie by selection. I typed questions I already knew the answers to, got good results, and felt done. Then I wrote down twenty questions a real user might ask, including ones whose answers were split across two notes or phrased in words the note never uses. Retrieval failed about a third of them. Usually the right chunk existed and ranked fourth or fifth, just below the cut-off.

So I turned those twenty questions into a small eval harness. Each entry has the question and the chunk (or note) that should answer it. The harness measures recall at 5: how often an acceptable chunk appears in the top five results. It is ten lines of Python and it changed how I worked. Every change to chunking, ranking, or the embedding model became a before-and-after number instead of a vibe.

The failures fell into three buckets, and each had a different fix. Chunks cut at the wrong boundary needed the overlap and heading-context changes described above. Vocabulary gaps — the question says "car", the note says "vehicle" — mostly fixed themselves once I understood that was the embedding model's one real job. And plain ranking losses, where the right chunk sat at rank six, responded to retrieval depth: fetch twenty candidates, then let a cheap second pass (in my case, keyword score plus similarity, no extra model call) pick the final five. Raising the cut-off from 5 to 20 candidates cost nothing measurable at my scale and recovered most of the near-misses.

The eval showed me that two chunk boundaries split the wrong paragraphs. No framework upgrade would have caught that; the twenty test questions did.

## Where the model actually earns its keep

Embeddings earn their keep bridging vocabulary gaps: the question says "car," and the note says "vehicle." Chunking, indexing, ranking, and evaluation are ordinary engineering. Treat the model as a dependency with quirks, not the product. Before tuning anything, write down twenty questions your system should answer.
