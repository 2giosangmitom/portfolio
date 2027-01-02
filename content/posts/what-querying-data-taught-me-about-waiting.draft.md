---
title: What querying data taught me about waiting
description: Notes on feedback loops, patience, and why the first plausible answer is usually the wrong one.
date: 2026-12-20
draft: true
tags:
  - data
  - notes
---

_Idea to develop: the moment between running a query and trusting its result is where data work actually happens. Most of my mistakes have lived in that gap._

A query that returns rows feels like an answer. It is not. It is, at best, a very confident rumor. The first plausible result is shaped by everything you did not check: the join you assumed was one-to-one, the filter you forgot because the column "obviously" only contained clean values, the timezone nobody declared. Data rarely lies maliciously. It lies the way a polite colleague lies — by telling you exactly what you asked, whether or not that is what you meant.

## The discipline of the second question

Every number should provoke a second question. Where did these rows come from? What did the join silently duplicate? What does the distribution look like before the aggregation irons it flat? I have started thinking of the second question as the actual job. The first query is typing. The second question is thinking.

Practical habits that help, still being refined:

- Count rows before and after every join. Duplication is invisible until you count.
- Look at the raw values, not just the aggregates. Averages forgive everything, including fraud.
- When a result surprises you, decide in advance whether surprise means "discovery" or "bug" — and what evidence would distinguish them.

## Waiting is a skill

There is also the literal waiting: the slow query, the big export, the pipeline that runs while you watch it like a kettle. I used to fill that time with context-switching — checking messages, starting other work — and then return to results I no longer fully remembered asking about. Now I try to treat the wait as part of the analysis. While the query runs, I write down my prediction. Literally: "I expect roughly X, because Y." If the result agrees, at least I know what I believed. If it disagrees, the gap between prediction and result is suddenly the most informative thing on the screen.

TODO:

- [ ] A concrete example: the join that doubled a revenue number. Still need to anonymize it properly.
- [ ] Connect this to sqmeow: why browsing raw tables before writing SQL has saved me more than once.
- [ ] Ending: waiting is not passive. It is where the hypothesis forms.

_Status: opening and middle exist. Needs the example and an ending that earns the title._
