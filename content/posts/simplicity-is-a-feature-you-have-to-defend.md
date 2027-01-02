---
title: Simplicity is a feature you have to defend
description: Complexity arrives one reasonable decision at a time. On complexity budgets, boring technology, and building things you can still understand at 2 a.m.
date: 2026-12-12
tags:
  - essay
  - engineering
---

Nobody sets out to build a complicated system. Complexity is not chosen; it accumulates — one reasonable decision at a time. A cache here, because the query is slow. An abstraction there, because the second use case appeared. A queue, a retry policy, a fallback path. Each step is defensible in the meeting where it happens. The system that results is the sum of those defenses, and it is usually indefensible as a whole.

I have come to think simplicity is not the absence of features. It is a feature — arguably the most expensive one — and like every expensive feature, it has to be defended deliberately, continuously, and usually against reasonable people making reasonable suggestions.

## Every system has a complexity budget

Think of complexity as money. A young project is rich: it can afford a framework, a plugin architecture, three deployment targets. But the budget is not replenished by revenue; it is replenished by *understanding*. Every moving part must be understood by someone — ideally whoever is awake when it breaks. When a project outgrows the team's understanding, no amount of cleverness in the code compensates. The interest on that debt is paid in debugging sessions, in hesitation before touching anything, in the quiet knowledge that nobody really knows how the whole thing works anymore.

The practical question is never "is this abstraction elegant?" but "can I afford to understand this, forever, including on the worst day?" A small team — and every team is small compared to the systems it operates at 3 a.m. — spends that budget on domain problems or on infrastructure plumbing. It cannot spend it on both.

This is why I reach for boring technology so often. Boring is not an insult; boring is a subsidy. A boring tool has a decade of blog posts explaining its failure modes. Its defaults were chosen by people who already made your mistake. Choosing it is not a lack of ambition — it is refusing to spend your complexity budget on problems somebody else has already solved and documented.

## The 2 a.m. test

Somewhere along the way I adopted a crude test for design decisions: *can I explain this system, out loud, to a tired person, in five minutes, without hand-waving?* If the explanation requires the phrase "basically, what happens is…", the design has a leak. If it requires a diagram with arrows crossing, it has two.

The test is crude because it is not about elegance. A system can be ugly and still pass — a single script, badly formatted, that does exactly one thing in a straight line is a joy at 2 a.m. And a system can be beautiful and fail completely: twelve services, each locally impeccable, whose interaction nobody can hold in their head when the pager goes off.

Simplicity, in this sense, is not minimalism. Minimalism is an aesthetic. Simplicity is an operational property: *the distance between what the system does and what you can say about it.* Keep that distance small and everything else — onboarding, debugging, saying no to features — gets easier. Let it grow and every task inherits a surcharge.

## Saying no is the whole job

Most complexity does not arrive as bad code. It arrives as *yes*. Yes to the admin panel nobody asked for. Yes to supporting the second database "just in case". Yes to the configuration flag that makes every deployment a unique snowflake. Each yes is small, kind, and almost free at the moment it is given. The bill arrives later, itemized as cognitive load.

Defending simplicity therefore looks, from the outside, like being difficult. It is asking "what breaks if we don't?" before "how would we build it?". It is being willing to re-run the same boring query manually for three months before automating it, because three months of manual work is data, and automation built on data is usually simpler than automation built on imagination.

It is also, I have learned, a social skill disguised as a technical one. Nobody gets promoted for the feature they talked the team out of. Nobody's portfolio lists the server they never provisioned. The rewards all flow toward addition, which means simplicity survives only where someone is willing to absorb that social cost on its behalf — every week, in small refusals, without applause.

## Simplicity is not smallness

None of this is an argument for tiny systems, and it is certainly not an argument for under-engineering the parts that genuinely carry risk. A payment flow should be paranoid. A migration should be reversible. The claim is narrower and, I think, harder: spend your complexity where the domain is actually complicated, and refuse to spend it anywhere else. Most codebases are complicated in exactly one place — the business rules, the strange legacy data, the physics of the problem — and accidentally complicated everywhere else.

The accidental kind is the kind worth fighting, because it buys nothing. It does not make the product faster, safer, or better. It only makes the next person — often you, months later, tired and rushed — pay for decisions they never got to vote on.

## What I keep coming back to

I build tools for a living, mostly small ones, and I maintain them alone. That may be why simplicity stopped being a taste and became a survival strategy: a system only I understand is a system only I can fix, and I am not as awake at 2 a.m. as I used to be. But I suspect the lesson generalizes. Every codebase has a future reader. Every design decision is a letter to them — explaining either *here is why this is the way it is*, or *good luck*.

Simplicity is the decision to write the first letter. It costs effort up front, it earns nothing visible, and it is the closest thing engineering has to a moral choice. I try to make it on purpose, while I still can — before the next reasonable suggestion arrives.
