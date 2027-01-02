---
title: Learning Rust in public, badly
description: Honest notes on the borrow checker, fighting the compiler, and what "thinking in ownership" actually changed in my other code.
date: 2027-01-02
draft: true
tags:
  - rust
  - learning
  - notes
---

_I am writing this down while it still hurts, which is the only time learning notes are worth anything._

Years of managed languages gave me a particular kind of confidence: I can make almost anything work, eventually, by adding reassurance until the compiler or runtime stops complaining. Rust declined to participate in this strategy. It asks a harder question, repeatedly, in public, in red text: *who owns this, and can you prove it?*

## Fighting the compiler is a phase, not a personality

The first week, every error felt like an accusation. The second week, patterns emerged: most fights were the same three fights. Moving a value and then wanting it back. Borrowing something immutably while the compiler could see an upcoming mutable borrow I had stopped seeing. Writing lifetime annotations the way I used to write incantations — because the error went away, not because I understood it.

The shift, when it came, was not "the borrow checker got easier." It was that I stopped writing code as if ownership were an implementation detail and started deciding it first, on paper, before the function signature: *this function takes ownership; that one borrows; this data lives here because that is where its meaning lives.* The compiler stopped arguing the moment I started answering its question before it asked.

## What leaked into the Java and TypeScript

The surprising part is how much of this discipline travels. In Java, I now ask who owns a mutable collection before passing it into three layers of services. In TypeScript, I reach for `Readonly` earlier and argue about mutation points in code review the way I used to only argue about names. Rust did not make me faster in those languages. It made me slower in a specific way — the way that prevents the expensive bugs, the ones that arrive as "sometimes the list is empty" three sprints later.

TODO:

- [ ] One concrete before/after: the refactor where explicit ownership deleted a whole class of defensive copying. Need a small, publishable example.
- [ ] Be honest about what Rust has *not* fixed: async, lifetimes in trait objects, and my still-mysterious relationship with `Pin<Box<dyn Future>>`.
- [ ] Ending candidate: "The compiler is not your opponent. It is the only reviewer who reads everything, every time, and never gets tired."

_Status: raw notes. The before/after example is the missing core — without it this is a diary entry, not an essay._
