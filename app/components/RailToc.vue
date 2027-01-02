<script setup lang="ts">
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion-v";

export interface RailTocItem {
  id: string;
  label: string;
  depth?: number;
}

interface Point {
  x: number;
  y: number;
}

interface Geometry {
  nodes: Point[];
  d: string;
  width: number;
  height: number;
}

const props = withDefaults(
  defineProps<{ items: RailTocItem[]; offset?: number; indent?: number; title?: string }>(),
  { offset: 96, indent: 14, title: "On this page" },
);

const RAIL_X = 5;
const LABEL_GAP = 14;
const PLANE_HOLE = 4;
// The rail must travel this far against its facing before the plane turns,
// so scroll jitter near a heading cannot flip it back and forth.
const TURN_SLACK = 2;

const reducedMotion = useReducedMotion();
const maskId = `rail-toc-${useId().replace(/[^\w-]/g, "")}`;

const listRef = ref<HTMLElement>();
const rowRefs = ref<(HTMLElement | null)[]>([]);
const pathRef = ref<SVGPathElement>();
const holeRefs: (SVGCircleElement | null)[] = [];

const geometry = ref<Geometry>();
const reached = ref(1);

const lengths = ref<number[]>([]);
const totalLength = ref(0);
let placed = false;
let pinned: number | null = null;
let userScrolled = false;
let facing: 1 | -1 = 1;
let turnFrom = 0;

const target = useMotionValue(0);
const travel = useSpring(target, { stiffness: 140, damping: 26, mass: 0.6 });
// useReducedMotion resolves synchronously, so this picks once at setup.
const distance = reducedMotion.value ? target : travel;

const x = useMotionValue(0);
const y = useMotionValue(0);
const heading = useMotionValue(180);
const turn = useSpring(heading, { stiffness: 260, damping: 30 });
const filled = useMotionValue(0);

function buildPath(nodes: Point[]) {
  const points: Point[] = [{ x: nodes[0]!.x, y: 0 }, nodes[0]!];
  for (let i = 1; i < nodes.length; i++) {
    const from = nodes[i - 1]!;
    const to = nodes[i]!;
    if (from.x !== to.x) {
      const bend = (to.y - from.y) * 0.3;
      points.push({ x: from.x, y: from.y + bend }, { x: to.x, y: to.y - bend });
    }
    points.push(to);
  }
  return points.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
}

// The rail only ever runs downward, so y is monotonic along its length.
function lengthAtY(path: SVGPathElement, total: number, targetY: number) {
  let lo = 0;
  let hi = total;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (path.getPointAtLength(mid).y < targetY) lo = mid;
    else hi = mid;
  }
  return hi;
}

function pose(length: number) {
  const path = pathRef.value;
  if (!path || !totalLength.value) return;
  const at = path.getPointAtLength(length);
  const behind = path.getPointAtLength(Math.max(0, length - 1));
  const ahead = path.getPointAtLength(Math.min(totalLength.value, length + 1));
  x.set(at.x);
  y.set(at.y);
  for (const hole of holeRefs) {
    hole?.setAttribute("cx", `${at.x}`);
    hole?.setAttribute("cy", `${at.y}`);
  }
  // Lucide's send icon points up-right, so it needs 45deg less than an up-pointing glyph.
  const angle =
    (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI +
    45 +
    (facing < 0 ? 180 : 0);
  const prev = heading.get();
  heading.set(angle + 360 * Math.round((prev - angle) / 360));
  filled.set(length / totalLength.value);
  reached.value = lengths.value.filter((n) => n <= length + 0.5).length;
}

useMotionValueEvent(distance, "change", pose);

function aim(next: number) {
  if ((next - turnFrom) * facing > 0) turnFrom = next;
  else if (Math.abs(next - turnFrom) > TURN_SLACK) {
    facing = facing > 0 ? -1 : 1;
    turnFrom = next;
  }
  target.set(next);
}

function sync() {
  const nodes = lengths.value;
  if (!nodes.length) return;

  // A clicked heading holds the plane until the reader scrolls themselves,
  // since headings near the end cannot scroll all the way to the anchor.
  if (pinned !== null) {
    aim(nodes[pinned] ?? nodes[0]!);
    return;
  }

  const scrollTop = window.scrollY;
  const viewHeight = window.innerHeight;
  const scrollHeight = document.documentElement.scrollHeight;
  const remaining = Math.max(0, scrollHeight - viewHeight - scrollTop);
  const line = Math.min(props.offset, scrollTop);
  const anchor = line + Math.max(0, viewHeight - line - remaining);

  const tops = props.items.map((item) => {
    const el = document.getElementById(item.id);
    return el ? el.getBoundingClientRect().top : Infinity;
  });

  const index = tops.findLastIndex((top) => top <= anchor);
  let next: number;
  if (index === -1) next = nodes[0]!;
  else if (index === nodes.length - 1) next = nodes[index]!;
  else {
    const span = tops[index + 1]! - tops[index]!;
    const progress = span > 0 ? (anchor - tops[index]!) / span : 0;
    next = nodes[index]! + Math.min(1, Math.max(0, progress)) * (nodes[index + 1]! - nodes[index]!);
  }

  aim(next);
  if (!placed) {
    placed = true;
    travel.jump(next);
    pose(next);
    turn.jump(heading.get());
  }
}

function measure() {
  const list = listRef.value;
  if (!list || !props.items.length) return;
  const nodes = props.items.map((item, i) => {
    const row = rowRefs.value[i];
    return {
      x: RAIL_X + (item.depth ?? 0) * props.indent,
      y: row ? row.offsetTop + row.offsetHeight / 2 : 0,
    };
  });
  geometry.value = {
    nodes,
    d: buildPath(nodes),
    width: Math.max(...nodes.map((n) => n.x)) + RAIL_X + 4,
    height: list.offsetHeight,
  };
}

watch(geometry, async () => {
  await nextTick();
  const path = pathRef.value;
  if (!path || !geometry.value) return;
  totalLength.value = path.getTotalLength();
  lengths.value = geometry.value.nodes.map((n) => lengthAtY(path, totalLength.value, n.y));
  sync();
  pose(distance.get());
});

let resizeObserver: ResizeObserver | undefined;

onMounted(() => {
  measure();
  document.fonts?.ready.then(measure).catch(() => {});
  if (listRef.value) {
    resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(listRef.value);
  }

  const onIntent = () => {
    userScrolled = true;
  };
  const onScroll = () => {
    if (pinned !== null && userScrolled) pinned = null;
    sync();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onIntent, { passive: true });
  window.addEventListener("touchstart", onIntent, { passive: true });
  window.addEventListener("pointerdown", onIntent);
  window.addEventListener("keydown", onIntent);
  window.addEventListener("resize", sync);
  onUnmounted(() => {
    resizeObserver?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("wheel", onIntent);
    window.removeEventListener("touchstart", onIntent);
    window.removeEventListener("pointerdown", onIntent);
    window.removeEventListener("keydown", onIntent);
    window.removeEventListener("resize", sync);
  });
});

function select(index: number) {
  const el = document.getElementById(props.items[index]!.id);
  if (!el) return;
  pinned = index;
  userScrolled = false;
  sync();
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top - props.offset, behavior: reducedMotion.value ? "auto" : "smooth" });
}

const active = computed(() => Math.max(0, reached.value - 1));
</script>

<template>
  <nav :aria-label="title" class="w-max max-w-full text-sm">
    <p class="mb-3 flex items-center gap-2 font-medium text-muted">
      <UIcon name="i-lucide-list" class="size-3.5" aria-hidden="true" />
      {{ title }}
    </p>

    <ul ref="listRef" class="relative">
      <svg
        v-if="geometry"
        class="pointer-events-none absolute left-0 top-0 overflow-visible"
        :width="geometry.width"
        :height="geometry.height"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            :id="`${maskId}-fade`"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            :y2="Math.max(0, (geometry.nodes[0]?.y ?? 0) - 4)"
          >
            <stop offset="0" stop-color="black" />
            <stop offset="1" stop-color="white" />
          </linearGradient>
          <mask
            :id="maskId"
            maskUnits="userSpaceOnUse"
            x="-8"
            y="-8"
            :width="geometry.width + 16"
            :height="geometry.height + 16"
          >
            <rect
              x="-8"
              y="-8"
              :width="geometry.width + 16"
              :height="geometry.height + 16"
              :fill="`url(#${maskId}-fade)`"
            />
            <circle
              v-for="(node, i) in geometry.nodes"
              :key="i"
              :cx="node.x"
              :cy="node.y"
              r="4"
              fill="black"
            />
            <circle
              :ref="(el) => (holeRefs[0] = el as SVGCircleElement | null)"
              :r="PLANE_HOLE"
              fill="black"
            />
          </mask>
          <mask
            :id="`${maskId}-nodes`"
            maskUnits="userSpaceOnUse"
            x="-8"
            y="-8"
            :width="geometry.width + 16"
            :height="geometry.height + 16"
          >
            <rect
              x="-8"
              y="-8"
              :width="geometry.width + 16"
              :height="geometry.height + 16"
              fill="white"
            />
            <circle
              :ref="(el) => (holeRefs[1] = el as SVGCircleElement | null)"
              :r="PLANE_HOLE"
              fill="black"
            />
          </mask>
        </defs>

        <g :mask="`url(#${maskId})`">
          <path
            ref="pathRef"
            :d="geometry.d"
            fill="none"
            stroke-width="1.25"
            stroke-dasharray="2 5"
            stroke-linecap="round"
            stroke-linejoin="round"
            style="stroke: color-mix(in oklab, var(--ui-text) 25%, transparent)"
          />
          <motion.path
            :d="geometry.d"
            fill="none"
            stroke-width="1.25"
            stroke-linejoin="round"
            style="stroke: var(--ui-primary)"
            :style="{ pathLength: filled }"
          />
        </g>

        <g :mask="`url(#${maskId}-nodes)`">
          <circle
            v-for="(node, i) in geometry.nodes"
            :key="items[i]?.id ?? i"
            :cx="node.x"
            :cy="node.y"
            :r="i < reached ? 3 : 3.25"
            stroke-width="1.25"
            class="transition-all duration-200"
            :style="{
              fill: i < reached ? 'var(--ui-primary)' : 'transparent',
              stroke:
                i < reached
                  ? 'var(--ui-primary)'
                  : 'color-mix(in oklab, var(--ui-text) 40%, transparent)',
            }"
          />
        </g>
      </svg>

      <motion.div
        v-if="geometry"
        class="pointer-events-none absolute left-0 top-0 -ml-2 -mt-2 grid size-4 place-items-center text-primary"
        :style="{
          x,
          y,
          rotate: reducedMotion ? heading : turn,
          filter: 'drop-shadow(0 0 2px rgb(0 0 0 / 0.35))',
        }"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-send" class="size-4" />
      </motion.div>

      <li
        v-for="(item, i) in items"
        :key="item.id"
        :ref="(el) => (rowRefs[i] = el as HTMLElement | null)"
      >
        <button
          type="button"
          :aria-current="i === active ? 'location' : undefined"
          class="block w-full cursor-pointer rounded-md py-1.5 pr-2 text-left leading-5 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
          :class="i === active ? 'font-medium text-highlighted' : 'text-muted hover:text-toned'"
          :style="{ paddingLeft: `${RAIL_X + (item.depth ?? 0) * indent + LABEL_GAP}px` }"
          @click="select(i)"
        >
          {{ item.label }}
        </button>
      </li>
    </ul>
  </nav>
</template>
