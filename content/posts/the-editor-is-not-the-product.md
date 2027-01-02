---
title: The editor is not the product
description: What building a database client inside Neovim taught me about tools, attention, and the quiet cost of switching contexts.
date: 2026-11-24
tags:
  - essay
  - neovim
  - tools
---

Somewhere in the middle of building [sqmeow.nvim](https://github.com/2giosangmitom/sqmeow.nvim) — a database client that lives inside Neovim — I had a small, uncomfortable realization: I was not really in the business of database clients. I was in the business of *staying put*.

Every time I needed to look at a table, my hands left the editor, opened a GUI tool, waited for it to remember the connection, found the query box, ran the query, squinted at the results, and came back. Each detour might be twenty seconds. But twenty seconds, forty times a day, is not twenty seconds. It is a tax on attention, paid in a currency you only notice when the account is empty: the thread of whatever you were thinking about before the detour. Threads are fragile. Reloading one costs far more than the detour did.

So I started asking a different question. Not "which database GUI is best?" but "why does looking at data require leaving the place where I already am?"

## The tool you live in is never just a tool

An editor is not a product you use; it is a place you inhabit. Your muscle memory lives there. Your half-formed thoughts live there, in buffers and scratch files and unnamed splits. When a task forces you out of that place, you do not merely switch applications — you abandon a posture. You have to rebuild your mental model of the data inside someone else's interface, in someone else's idioms, and then translate the answer back.

This is why the "just use the right tool for the job" advice, while usually correct, is incomplete. The right tool is not only about capability. It is also about *distance*. A mediocre query box inside your editor can beat a beautiful one three windows away, because the cost of the journey is charged against your thinking, not against the clock.

I do not think this is a Neovim-specific insight. It is the same reason people keep spreadsheets open next to the code that produces them, keep a notebook beside the keyboard, keep one terminal tab permanently parked on `psql`. We are constantly, quietly building little bridges between the places we think in. The plugins I write are just my share of that bridge-building, made explicit.

## Building for an audience of one, honestly

sqmeow started as a bridge for a single user: me. That sounds like a limitation, but it turned out to be a kind of honesty. When you are your own only user, there is nowhere to hide. If browsing a table is awkward, you feel it forty times a day and fix it or quit. If a feature is unused, it never gets built, because building it would mean arguing with yourself at the keyboard, and yourself always wins.

Writing plugins for an audience of one has a second benefit: scope stays small. A general-purpose database client wants connection managers, query histories, charting, collaboration, sync. A client for one person's workflow wants: connect, browse, filter, sort, run a query, look at the result, get back to work. The second list is short enough to finish. The first list is a career.

There is a temptation, once other people start using your tool, to chase the first list. Every issue is a feature request in disguise. Every "wouldn't it be nice if" is plausible. I have learned to treat that temptation the way I treat a clever abstraction in production code: with suspicion. Popularity is not a design. The moment a small tool starts trying to be all things, it stops being the thing that made it good — the thing that made a specific itch disappear.

> A tool built for one person and shared honestly will outlast a platform built for everyone and maintained unwillingly.

## Maintenance is a promise you make in public

Publishing a plugin changes your relationship with it. Unpublished code can be abandoned silently. Published code makes a promise — that someone else's workflow now depends, however lightly, on your spare evenings. I did not fully understand this until the first bug reports arrived for code I had written as if nobody would ever read it.

Maintaining open source in the margins of a day job is a practice in saying *enough*. Enough features. Enough polish. Enough documentation — not perfect documentation, but the paragraph that saves the next person the hour you spent being confused. The tool does not need to be impressive. It needs to be *finished*, in the modest sense: it does the few things it claims to do, and it does them without surprising you.

That modesty is harder than ambition. Ambition photographs well; modesty just quietly works for years.

## What I actually learned

I set out to build a database client. What I built, mostly, was evidence for a belief I already held: the best software is usually small, close at hand, and shaped by the real friction of a real workflow. The editor is not the product. The product is the uninterrupted thought the editor protects — and every tool I build now is judged by a single question: does it help me stay in the room with my own thinking, or does it ask me to leave?

sqmeow.nvim passes that test often enough to keep. And on the days it doesn't, the fix is rarely a feature. It is usually removing something.
