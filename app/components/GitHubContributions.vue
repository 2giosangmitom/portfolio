<script setup lang="ts">
import { AnimatePresence, animate, motion, stagger, useReducedMotion } from "motion-v";
import type { ContributionDay, GitHubActivity } from "../../shared/types/github-activity";

const CELL_SIZE = 11;
const GAP = 3;
const CARD_PADDING = 32; // p-4 on both sides
const CARD_BORDER = 2; // UCard's 1px ring on each side
const MAX_YEARS = 5;
const COLUMN_STAGGER = 0.012;
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const MIN_LABEL_WEEKS = 3;
const OPACITIES = [0, 0.3, 0.52, 0.76, 1];

type Week = (ContributionDay | null)[];

/** Pad the first week back to Sunday and the last week to Saturday, then chunk into weeks. */
function buildWeeks(days: ContributionDay[]): Week[] {
  if (!days.length) return [];
  const leadingPad = new Date(`${days[0]!.date}T00:00:00Z`).getUTCDay();
  const cells: Week[number][] = [...Array<null>(leadingPad).fill(null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/** Label a month only where its run of weeks is wide enough to hold the text. */
function monthLabelsFor(weeks: Week[]): (string | null)[] {
  const labels: (string | null)[] = weeks.map(() => null);
  const monthAt = (i: number) => weeks[i]?.find(Boolean)?.date.slice(5, 7);
  let start = 0;
  for (let i = 1; i <= weeks.length; i++) {
    if (i < weeks.length && monthAt(i) === monthAt(start)) continue;
    if (i - start >= MIN_LABEL_WEEKS) {
      labels[start] = MONTH_NAMES[Number(monthAt(start)) - 1] ?? null;
    }
    start = i;
  }
  return labels;
}

const selectedYear = ref<number>();
const { data: activity, status } = await useFetch<GitHubActivity>("/api/github-activity", {
  query: computed(() => (selectedYear.value ? { year: selectedYear.value } : {})),
  watch: [selectedYear],
  default: () => ({ years: [], year: new Date().getFullYear(), total: 0, days: [] }),
});

const reducedMotion = useReducedMotion();
const years = computed(() => (activity.value?.years ?? []).slice(0, MAX_YEARS));
const total = computed(() => activity.value?.total ?? 0);
const isLoading = computed(() => status.value === "pending");

const weeks = computed(() => buildWeeks(activity.value?.days ?? []));

// Measure the wrapper and subtract the year column's real width, so the
// card and the buttons sit together as one centered group with a fixed gap.
const measureRef = ref<HTMLElement>();
const yearsRef = ref<HTMLElement>();
const availableWidth = ref(0);

function measure() {
  const el = measureRef.value;
  if (!el) return;
  const beside = yearsRef.value && window.matchMedia("(min-width: 1280px)").matches;
  const reserve = beside ? yearsRef.value!.offsetWidth + 16 : 0;
  availableWidth.value = Math.max(0, el.clientWidth - reserve);
}

let resizeObserver: ResizeObserver | undefined;
onMounted(() => {
  measure();
  resizeObserver = new ResizeObserver(measure);
  if (measureRef.value) resizeObserver.observe(measureRef.value);
  if (yearsRef.value) resizeObserver.observe(yearsRef.value);
});
onUnmounted(() => resizeObserver?.disconnect());

watch(years, async () => {
  await nextTick();
  measure();
  // Observing the same element twice is a no-op.
  if (yearsRef.value) resizeObserver?.observe(yearsRef.value);
});

/** Whole weeks that fit at fixed cell size. Unmeasured (0) means "show everything". */
const fittedColumns = computed(() => {
  if (!availableWidth.value) return weeks.value.length;
  const inner = availableWidth.value - CARD_PADDING - CARD_BORDER;
  return Math.max(1, Math.floor((inner + GAP) / (CELL_SIZE + GAP)));
});

const visibleWeeks = computed(() => weeks.value.slice(-fittedColumns.value));
const monthLabels = computed(() => monthLabelsFor(visibleWeeks.value));
const cardWidth = computed(() =>
  visibleWeeks.value.length
    ? `${visibleWeeks.value.length * (CELL_SIZE + GAP) - GAP + CARD_PADDING + CARD_BORDER}px`
    : undefined,
);
const ghostWeeks = computed<Week[]>(() =>
  Array.from({ length: fittedColumns.value }, () => Array<null>(7).fill(null)),
);

// Sweep cells in column by column whenever a year finishes loading.
const gridRef = ref<HTMLElement>();
watch(
  () => [activity.value?.year, status.value] as const,
  async ([, state]) => {
    if (state !== "success") return;
    await nextTick();
    if (!gridRef.value || reducedMotion.value) return;
    animate(
      gridRef.value.querySelectorAll("[data-cell]"),
      { opacity: [0, 1], scale: [0.4, 1] },
      { duration: 0.35, delay: stagger(COLUMN_STAGGER / 7), ease: "easeOut" },
    );
  },
);

// Hover tooltip, clamped to the viewport edges.
const hovered = ref<{ text: string; x: number; y: number }>();
const dayLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function onCellEnter(day: ContributionDay, event: PointerEvent) {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const noun = day.count === 1 ? "contribution" : "contributions";
  const text = `${day.count} ${noun} on ${dayLabel.format(new Date(`${day.date}T12:00:00`))}`;
  const x = Math.min(Math.max(rect.left + rect.width / 2, 90), window.innerWidth - 90);
  hovered.value = { text, x, y: rect.top };
}
</script>

<template>
  <div
    ref="measureRef"
    class="flex flex-col items-center gap-4 xl:flex-row xl:items-start xl:justify-center"
  >
    <UCard class="max-w-full shrink-0" :style="{ width: cardWidth }" :ui="{ body: 'p-4 sm:p-4' }">
      <USkeleton v-if="isLoading && !total" class="mb-4 h-6 w-52" />
      <p v-else class="mb-3 px-1.5 text-base font-medium text-highlighted tabular-nums">
        {{ total.toLocaleString() }} contributions in {{ activity?.year }}
      </p>

      <!-- Ghost grid: same footprint as the real one, so switching years never shifts layout. -->
      <div
        v-if="isLoading && !weeks.length"
        aria-hidden="true"
        class="flex justify-center gap-[3px]"
      >
        <div
          v-for="(week, weekIndex) in ghostWeeks"
          :key="weekIndex"
          class="flex flex-col gap-[3px] motion-safe:animate-pulse"
        >
          <span
            v-for="(_, i) in week"
            :key="i"
            class="block rounded-[3px] bg-elevated"
            :style="{ width: `${CELL_SIZE}px`, height: `${CELL_SIZE}px` }"
          />
        </div>
      </div>

      <div
        v-else-if="visibleWeeks.length"
        role="region"
        aria-label="Contribution activity"
        tabindex="0"
        class="overflow-hidden"
        @pointerleave="hovered = undefined"
      >
        <motion.div
          :key="activity?.year"
          :initial="reducedMotion ? false : { opacity: 0, filter: 'blur(6px)' }"
          :animate="{ opacity: 1, filter: 'blur(0px)' }"
          :transition="{
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1],
            delay: reducedMotion ? 0 : (visibleWeeks.length - 1) * COLUMN_STAGGER,
          }"
          class="mb-[3px] flex justify-center gap-[3px]"
          aria-hidden="true"
        >
          <span
            v-for="(label, i) in monthLabels"
            :key="i"
            class="relative h-3 shrink-0 text-[10px] leading-none text-muted"
            :style="{ width: `${CELL_SIZE}px` }"
          >
            <span v-if="label" class="absolute left-0 top-0">{{ label }}</span>
          </span>
        </motion.div>

        <div
          ref="gridRef"
          role="img"
          :aria-label="`${total.toLocaleString()} contributions in ${activity?.year}`"
          class="flex justify-center gap-[3px]"
        >
          <div
            v-for="(week, weekIndex) in visibleWeeks"
            :key="weekIndex"
            class="flex flex-col gap-[3px]"
          >
            <!-- Outer span takes the sweep animation; inner span owns the color, so the animation's
                   opacity keyframes never flatten the level scale. -->
            <span
              v-for="(day, dayIndex) in week"
              :key="day?.date ?? `pad-${dayIndex}`"
              data-cell
              class="block shrink-0"
              :class="day ? '' : 'invisible'"
              :style="{ width: `${CELL_SIZE}px`, height: `${CELL_SIZE}px` }"
              aria-hidden="true"
              @pointerenter="day ? onCellEnter(day, $event) : undefined"
            >
              <span
                v-if="day"
                class="block h-full w-full rounded-[3px]"
                :class="day.level ? 'bg-primary' : 'bg-elevated'"
                :style="{ opacity: day.level ? OPACITIES[day.level] : 1 }"
              />
            </span>
          </div>
        </div>
      </div>

      <UAlert
        v-else-if="!isLoading"
        color="neutral"
        variant="subtle"
        icon="i-lucide-gauge"
        title="Contribution data is temporarily unavailable"
        description="The live GitHub activity could not be loaded right now."
      />
    </UCard>

    <div
      v-if="years.length > 1"
      ref="yearsRef"
      class="flex flex-row flex-wrap justify-center gap-2 xl:flex-col"
      role="group"
      aria-label="Contribution year"
    >
      <UButton
        v-for="year in years"
        :key="year"
        :label="String(year)"
        :color="activity?.year === year ? 'primary' : 'neutral'"
        :variant="activity?.year === year ? 'solid' : 'subtle'"
        :loading="isLoading && selectedYear === year"
        :aria-pressed="activity?.year === year"
        class="flex-1 sm:flex-none xl:w-24"
        @click="selectedYear = year"
      />
    </div>

    <Teleport to="body">
      <AnimatePresence>
        <motion.div
          v-if="hovered"
          key="contribution-tooltip"
          class="pointer-events-none fixed z-50 rounded-[var(--ui-radius)] bg-inverted px-2 py-1 text-[11px] font-medium whitespace-nowrap text-inverted shadow-md"
          :style="{
            left: `${hovered.x}px`,
            top: `${hovered.y}px`,
            translate: '-50% calc(-100% - 8px)',
          }"
          :initial="reducedMotion ? false : { opacity: 0, scale: 0.94 }"
          :animate="{ opacity: 1, scale: 1 }"
          :exit="reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }"
          :transition="{ duration: 0.14, ease: 'easeOut' }"
        >
          {{ hovered.text }}
        </motion.div>
      </AnimatePresence>
    </Teleport>
  </div>
</template>
