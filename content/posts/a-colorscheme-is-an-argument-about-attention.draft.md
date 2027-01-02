---
title: A colorscheme is an argument about attention
description: What nightfall.nvim assumes about what deserves your eyes, and what should stay quiet.
date: 2026-12-27
draft: true
tags:
  - neovim
  - design
  - notes
---

_Every colorscheme is a claim about what matters in code. Most just make the claim by accident._

When I started [nightfall.nvim](https://github.com/2giosangmitom/nightfall.nvim), I told myself I was picking colors. Dracula-inspired, warm darks, something that would not hurt after six hours. But choosing fifty shades of highlight is not really choosing colors. It is deciding, fifty times, the same question: *when a tired person glances at this screen, what should jump out, and what should politely stay out of the way?*

## Brightness is volume

A colorscheme controls brightness the way an editor controls volume. Keywords at full saturation shout. Diagnostics shout louder — red on near-black is a fire alarm, which is sometimes right and often just noise. Most themes I have tried make everything a little too loud, so nothing is. The interesting design work is not in the loud elements; errors will find their red no matter what you do. The interesting work is in the quiet ones: comments, punctuation, inactive windows. How faint can a comment be before reading it becomes work? How invisible may brackets get before structure disappears?

nightfall's bet is that warming the background and calming the mid-tones lets a small number of accents — functions, diagnostics, the cursor line — carry the signal. Whether that bet is right is measurable in a way I trust: after a long day, which theme lets me keep reading without noticing the theme?

## Taste, compiled

There is an uncomfortable truth about colorschemes: they are taste artifacts that people adopt wholesale and then live inside for years. The maintainer's preferences become strangers' working conditions. That puts a strange weight on decisions as trivial as "how purple should TypeScript types be?" — weight I did not expect when I published the first version, and weight that has made me more conservative with every release, not less.

TODO:

- [ ] Write about Tree-sitter captures specifically: semantic groups are where a theme either respects code structure or flattens it.
- [ ] The variant question: light themes are a different argument, not the same argument inverted. Have I actually made that argument, or just inverted the palette?
- [ ] Ask users what they changed first. The overrides people apply are reviews of design decisions I got wrong.

_Status: thesis is clear, evidence is not yet. Needs the Tree-sitter section before this is publishable._
