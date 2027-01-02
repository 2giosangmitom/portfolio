<script setup lang="ts">
import { motion, useReducedMotion } from "motion-v";
import type { GitHubActivity } from "../../shared/types/github-activity";

const { data: activity, status } = await useFetch<GitHubActivity>("/api/github-activity", {
  server: false,
  default: () => ({ contributions: [], repositories: [] }),
});

const reducedMotion = useReducedMotion();
const contributions = computed(() => activity.value?.contributions ?? []);
const levels = [0, 1, 2, 3, 4];
const opacities = [0, 0.3, 0.52, 0.76, 1];

function monthForWeek(week: GitHubActivity["contributions"]) {
  const firstDay = week.find((day) => day.date.endsWith("-01"));
  return firstDay
    ? new Date(`${firstDay.date}T12:00:00`).toLocaleString("en", { month: "short" })
    : "";
}

const weeks = computed(() => {
  const start = contributions.value.findIndex(
    (day) => new Date(`${day.date}T00:00:00Z`).getUTCDay() === 0,
  );
  const days = contributions.value.slice(start < 0 ? 0 : start);

  return Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => {
    const week = days.slice(index * 7, index * 7 + 7);
    return { days: week, month: monthForWeek(week) };
  });
});
const total = computed(() => contributions.value.reduce((sum, day) => sum + day.count, 0));
</script>

<template>
  <motion.div
    :initial="reducedMotion ? false : { opacity: 0, y: 8 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: reducedMotion ? 0 : 0.35 }"
  >
    <UCard>
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div v-if="contributions.length" class="flex items-center gap-3">
            <NuxtImg
              provider="github"
              src="2giosangmitom"
              alt=""
              width="96"
              height="96"
              class="size-11 rounded-full object-cover ring ring-default"
            />
            <p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span class="font-display text-3xl font-semibold tabular-nums text-highlighted">
                {{ total.toLocaleString() }}
              </span>
              <span class="text-muted">contributions in the past year</span>
            </p>
          </div>
          <p v-else class="font-medium text-highlighted">GitHub contributions</p>

          <UButton
            to="https://github.com/2giosangmitom"
            target="_blank"
            rel="noopener noreferrer"
            icon="simple-icons:github"
            trailing-icon="i-lucide-arrow-up-right"
            label="View profile"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>
      </template>

      <USkeleton
        v-if="status === 'pending' || status === 'idle'"
        class="h-28"
        aria-label="Loading contributions"
      />

      <div
        v-else-if="weeks.length"
        role="region"
        aria-label="Contribution activity for the past year"
        tabindex="0"
        class="flex justify-center overflow-x-auto"
      >
        <figure>
          <div
            role="img"
            :aria-label="`${total.toLocaleString()} contributions over the past year`"
            class="relative flex w-max gap-x-px pt-4 sm:gap-x-0.5 xl:gap-x-[3px]"
          >
            <div
              v-for="(week, weekIndex) in weeks"
              :key="weekIndex"
              class="relative flex w-[3px] shrink-0 flex-col gap-y-px min-[360px]:w-1 sm:w-2 sm:gap-y-0.5 xl:w-3 xl:gap-y-1"
            >
              <span
                v-if="week.month"
                :class="!['Jan', 'Apr', 'Jul'].includes(week.month) ? 'invisible md:visible' : ''"
                class="absolute -top-4 left-0 whitespace-nowrap text-xs text-muted"
                aria-hidden="true"
              >
                {{ week.month }}
              </span>
              <span
                v-for="day in week.days"
                :key="day.date"
                :title="`${day.count} contributions on ${day.date}`"
                :class="day.level ? 'bg-success' : 'bg-elevated'"
                :style="{ opacity: day.level ? opacities[day.level] : 1 }"
                class="aspect-square w-full rounded-[2px]"
                aria-hidden="true"
              />
            </div>
          </div>

          <figcaption class="mt-4 flex justify-end">
            <div
              role="img"
              aria-label="Contribution levels, from less to more"
              class="flex items-center gap-1.5 text-xs text-muted"
            >
              <span>Less</span>
              <span
                v-for="level in levels"
                :key="level"
                :class="level ? 'bg-success' : 'bg-elevated'"
                :style="{ opacity: level ? opacities[level] : 1 }"
                class="size-3 rounded-[2px]"
                aria-hidden="true"
              />
              <span>More</span>
            </div>
          </figcaption>
        </figure>
      </div>

      <UAlert
        v-else
        color="neutral"
        variant="subtle"
        icon="i-lucide-gauge"
        title="Contribution data is temporarily unavailable"
        description="The live GitHub activity could not be loaded right now. The profile link above still works."
      />

      <template v-if="activity?.repositories.length" #footer>
        <details>
          <summary class="cursor-pointer font-medium">
            Recent public push activity
            <span class="ml-2 text-sm font-normal text-muted">
              {{ activity.repositories.length }} repos
            </span>
          </summary>

          <ul class="mt-4 grid gap-4 sm:grid-cols-3">
            <li v-for="repository in activity.repositories" :key="repository.href" class="min-w-0">
              <ULink
                :to="repository.href"
                target="_blank"
                rel="noopener noreferrer"
                class="block truncate"
              >
                {{ repository.name }}
              </ULink>
              <p class="text-sm text-muted">
                {{ repository.pushes }} {{ repository.pushes === 1 ? "push" : "pushes" }}
              </p>
            </li>
          </ul>
        </details>
      </template>
    </UCard>
  </motion.div>
</template>
