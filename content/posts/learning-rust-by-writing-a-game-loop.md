---
title: Learning Rust by writing a game loop
description: A fixed timestep, a tiny entity store, and the borrow checker lessons that leaked back into my day-job code.
date: 2027-01-02
tags:
  - rust
  - games
  - learning
---

I keep a hobby project that does almost nothing: a square moves when you press arrow keys. It has been the square for months. The project is not the point. The point is having a reason to write Rust badly, in small pieces, against a domain where mistakes are visible on screen a frame later.

A game loop turns out to be a strict teacher. It runs sixty times a second and forgives nothing about how you structure your state.

## The timestep is the whole design

My first loop updated entities by however much time had passed since the last frame. On a 120Hz monitor the square moved at one speed. On a tired laptop at 30fps it moved at another, and physics subtly changed with the hardware. Input latency changed too — held keys accumulated differently at different frame rates, so the square felt drunk on the slow machine. Nothing was technically broken. Everything was wrong in the way that only shows up when you watch it move.

Games solved this decades ago. Accumulate real elapsed time, then step the simulation in fixed increments of, say, 1/60 second.

```rust
const STEP: f64 = 1.0 / 60.0;

let mut acc = 0.0;
loop {
    let frame = clock.elapsed();
    acc += frame.min(MAX_FRAME); // cap it, or a hiccup means one giant step
    while acc >= STEP {
        world.update(STEP);
        acc -= STEP;
    }
    render(world, acc / STEP);
}
```

The cap matters more than the accumulator itself. Without it, a debugger pause or a window drag creates one huge step, and everything teleports. With it — I use a quarter second — the simulation slows down briefly and stays honest. The accumulator remainder is not waste, either. Dividing it by `STEP` gives an interpolation factor between the previous and current simulation states, which is how you render smoothly at 144Hz while simulating at 60Hz: positions are blended, never integrated twice.

Input goes through the same discipline. Key events arrive whenever the OS feels like delivering them, but they are sampled once per simulation step, not once per render frame. Held-key state lives in the world, edge-triggered presses are queued per step, and the simulation becomes a pure function of step number plus queued input. That purity is what later let me add a simple replay: record inputs per step, run the same steps, get the same square. No special recording machinery. The determinism falls out of the fixed timestep for free.

I have thought about this accumulator more than any other fifty lines I have written this year. It shows up everywhere once you see it: audio buffers, market data replay, animation systems, physics in a physics engine I am definitely not qualified to write. Real time is irregular. Simulation wants ticks. The distance between those two facts is where most hobby game loops quietly break.

## Ownership is a design question the compiler asks first

Storing entities sounds trivial until two systems want the same one. Movement iterates all entities. Collision wants pairs. Rendering wants positions. In the managed languages I use daily, I would pass references around and not think about it until something mutated under me in a way that took a day to find.

Rust made me answer "who owns this" before writing the update function. The answer that survived contact was boring: one `World` struct owns a `Vec<Entity>`, systems borrow it mutably one at a time, and entities refer to each other by index instead of pointer.

```rust
struct World {
    entities: Vec<Entity>,
}

impl World {
    fn alive(&self, id: usize) -> bool {
        id < self.entities.len() && self.entities[id].alive
    }

    fn despawn(&mut self, id: usize) {
        // swap_remove keeps the Vec packed; the moved entity's index changes,
        // which is fine because nothing outside holds a raw position for long.
        self.entities.swap_remove(id);
    }
}
```

Indexes, it turns out, are the unsung hero of game architecture. An index cannot dangle the way a reference can, and swapping removal keeps the array packed without shifting everything after it. The cost is deciding what an id means after a swap — the entity that moved into the hole answers to a new number — which I handle by treating ids as short-lived handles scoped to a single system pass, and by checking `alive` before trusting one across a removal. Generational indexes (id plus a counter that increments on reuse) are the grown-up version of the same idea; my square has not needed them yet, and skipping them until collisions actually bite is its own small lesson in not over-building.

The compiler fights I had in week one were almost all the same fight: trying to hold a reference into the Vec while pushing a new entity that might reallocate it. My collision pass originally looked like this in spirit — borrow an entity, walk the rest comparing against it, spawn a particle mid-loop when something hits. Rust rejected every version of that, correctly, because the spawn can invalidate the borrow. The fix was never a clever lifetime. It was restructuring so the code stopped needing two views of the same data at once: collect the collided pairs first (plain indexes, no borrows held), end the borrow, then spawn. The two-phase shape — read everything, then mutate — now shows up all over my non-Rust code too.

That lesson has since improved my Java and TypeScript more than I expected. I ask who owns a mutable collection before passing it three layers deep into a service. I reach for ids and indexes where I used to hand out live references and hope nobody mutated them. And when code wants to iterate a collection while modifying it, I now separate the phases on purpose instead of discovering the concurrent-modification exception in production. Rust did not make me faster in those languages. It made me slower in a specific way — the way that prevents the expensive bugs, the ones that arrive as "sometimes the list is empty" three sprints later.

## What the square taught me

The square still moves with arrow keys. It now does so at a constant speed on any monitor I own, steps its simulation at a fixed rate, interpolates rendering between steps, and stores entities in a way I can explain without hand-waving. That is the entire feature list, and it took real design to get a screenful of nothing this solid.

Small games are underrated teachers because the feedback is physical. A frame hitches and you see it. A timestep bug and the square accelerates like it owes you money. No test suite I have written gives feedback that honest. If you are learning a language, give it a loop that runs sixty times a second and refuses to lie to you.
