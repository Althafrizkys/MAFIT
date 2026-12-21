import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronIcon, PlayIcon, PlusIcon, ScaleIcon, TrainingIcon } from '../../components/layout/icons.tsx'
import { Page } from '../../components/layout/Page.tsx'
import { db } from '../../db/db.ts'
import { listEntriesForDate } from '../../db/foodEntries.ts'
import { ensureInitialTarget, getTargetForDate } from '../../db/nutritionTargets.ts'
import { getActiveRoutine } from '../../db/routines.ts'
import { getActiveSession, getLastFinishedSession } from '../../db/sessions.ts'
import type { BodyWeightLog, Routine, WorkoutSession } from '../../db/types.ts'
import { getLastExportAt } from '../../db/backup.ts'
import { getBackupReminderDays, getLastOnlineBackupAt } from '../../db/settings.ts'
import { getWeightGoalForDate } from '../../db/weightGoals.ts'
import { backupReminder } from '../../domain/backupReminder.ts'
import type { BackupReminder } from '../../domain/backupReminder.ts'
import { sumTotals } from '../../domain/dailyTotals.ts'
import { overviewWeeks, progressOverview } from '../../domain/overview.ts'
import { plannedDay, rotationSlots, weekSlots } from '../../domain/schedule.ts'
import { workoutTotals } from '../../domain/workout.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { parseLocalDate } from '../../lib/dateNav.ts'
import { formatDayMonth, formatDuration, formatLongDate } from '../../lib/time.ts'
import { formatWeightValue } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { NutritionSummary } from '../nutrition/NutritionSummary.tsx'
import { Avatar } from '../profile/ProfilePhoto.tsx'
import { ProgressOverviewContent } from './ProgressOverview.tsx'
import { formatStarted } from '../training/format.ts'
import { WEEKDAY_KEYS } from '../training/routines/weekdays.ts'

// Home dashboard (PRD 4.2; docs/phase-3-plan.md, decisions F–K). It only shows and
// links: actions such as Start or Rest done stay on the Training tab.
export function HomePage() {
  const today = todayString()

  // Home is the first screen, so it creates the first nutrition target too (decision J).
  useEffect(() => {
    void ensureInitialTarget(today)
  }, [today])

  const data = useLiveQuery(async () => {
    // Progress overview reads the last two weeks only (docs/phase-5-plan.md, S7).
    const from = overviewWeeks(today).lastWeek.start
    const [session, routine, entries, target, lastWorkout, latestWeight, recent, goal] = await Promise.all([
      getActiveSession(),
      getActiveRoutine(),
      listEntriesForDate(today),
      getTargetForDate(today),
      getLastFinishedSession(),
      db.bodyWeightLogs.orderBy('date').last(),
      Promise.all([
        db.workoutSessions.where('startedAt').aboveOrEqual(parseLocalDate(from).getTime()).toArray(),
        db.foodEntries.where('date').between(from, today, true, true).toArray(),
        db.nutritionTargets.toArray(),
        db.bodyWeightLogs.where('date').between(from, today, true, true).toArray(),
      ]),
      getWeightGoalForDate(today),
    ])
    const [lastFileAt, lastOnlineAt, profile, reminderDays] = await Promise.all([
      getLastExportAt(),
      getLastOnlineBackupAt(),
      db.profile.get('me'),
      getBackupReminderDays(),
    ])
    // An online backup counts as a backup too (PRD 13.35).
    const lastExportAt = Math.max(lastFileAt ?? 0, lastOnlineAt ?? 0) || null
    const [sessions, recentEntries, targets, weights] = recent
    return {
      profile: profile ?? null,
      session: session ?? null,
      routine: routine ?? null,
      totals: sumTotals(entries),
      target,
      lastWorkout: lastWorkout ?? null,
      latestWeight: latestWeight ?? null,
      overview: progressOverview(
        { sessions: sessions.filter((s) => s.status === 'finished'), entries: recentEntries, targets, weights },
        today,
      ),
      goal: goal ?? null,
      // "Now" is read inside the query, not during render (docs/phase-6-plan.md, Q2).
      backup: profile
        ? backupReminder({ lastExportAt, profileCreatedAt: profile.createdAt, now: Date.now(), reminderDays })
        : ({ due: false } as const),
    }
  }, [today])

  if (data === undefined) return null

  return (
    <Page
      title={t('home.title')}
      eyebrow={formatDayMonth(today)}
      action={
        data.profile && (
          <Link to="/profile" aria-label={t('profile.title')} className="press shrink-0 rounded-full">
            <Avatar name={data.profile.name} photo={data.profile.photo} className="size-11 text-lg" />
          </Link>
        )
      }
    >
      {data.backup.due && <BackupReminderCard reminder={data.backup} />}
      <TodayWorkoutCard session={data.session} routine={data.routine} today={today} />
      <CardLink to="/nutrition" label={t('home.nutrition')}>
        <NutritionSummary totals={data.totals} target={data.target} />
      </CardLink>
      <QuickActions hasActiveSession={data.session !== null} />
      {/* Side by side (docs/glass-ui-design.md, 4.6). */}
      <div className="grid grid-cols-2 gap-3">
        <WeightCard log={data.latestWeight} />
        <LastWorkoutCard session={data.lastWorkout} />
      </div>
      <ScheduleCard routine={data.routine} today={today} />
      <CardLink to="/progress" label={t('home.overview')}>
        <ProgressOverviewContent overview={data.overview} goal={data.goal} latest={data.latestWeight} />
      </CardLink>
    </Page>
  )
}

/** A whole card that opens its detail page. */
function CardLink({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="glass flex min-w-0 flex-col gap-3 rounded-card p-4 press"
    >
      <span className="flex items-center justify-between gap-2 text-secondary">
        <span className="text-sm font-semibold">{label}</span>
        <ChevronIcon size={16} />
      </span>
      {children}
    </Link>
  )
}

/** Today's workout: one row with a lime icon tile, as in the mockup (docs/glass-ui-design.md, 4.6). */
function WorkoutRowLink({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  return (
    <Link to={to} className="glass flex items-center gap-3.5 rounded-card p-4 press">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-fg">
        <TrainingIcon size={26} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold text-secondary">{label}</span>
        {children}
      </span>
      <span className="text-secondary">
        <ChevronIcon />
      </span>
    </Link>
  )
}

function Hint({ title, description }: { title: string; description?: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-semibold">{title}</span>
      {description && <span className="text-sm text-secondary">{description}</span>}
    </span>
  )
}

function TodayWorkoutCard({
  session,
  routine,
  today,
}: {
  session: WorkoutSession | null
  routine: Routine | null
  today: string
}) {
  if (session) {
    return (
      <WorkoutRowLink to="/training/session" label={t('training.inProgress')}>
        <span className="truncate text-xl font-bold">{session.title}</span>
        <span className="text-sm text-secondary">{formatStarted(session, today)}</span>
      </WorkoutRowLink>
    )
  }

  if (!routine) {
    return (
      <WorkoutRowLink to="/training" label={t('home.todayWorkout')}>
        <Hint title={t('home.noRoutine')} description={t('home.noRoutineHint')} />
      </WorkoutRowLink>
    )
  }

  const planned = plannedDay(routine, today)
  const label = routine.scheduleMode === 'rotation' ? t('home.nextWorkout') : t('home.todayWorkout')
  return (
    <WorkoutRowLink to="/training" label={label}>
      {planned.kind === 'empty' && <span className="font-semibold">{t('home.noDays')}</span>}
      {planned.kind === 'rest' && <span className="text-xl font-bold">{t('home.restDay')}</span>}
      {planned.kind === 'workout' && <span className="truncate text-xl font-bold">{planned.day.name}</span>}
      <span className="truncate text-sm text-secondary">
        {routine.name}
        {planned.kind === 'workout' && ` · ${t('home.exercises')}: ${planned.day.exercises.length}`}
      </span>
    </WorkoutRowLink>
  )
}

function QuickActions({ hasActiveSession }: { hasActiveSession: boolean }) {
  const actions = [
    { to: '/nutrition/add', label: t('home.addFood'), icon: <PlusIcon /> },
    hasActiveSession
      ? { to: '/training/session', label: t('home.resumeWorkout'), icon: <PlayIcon /> }
      : { to: '/training', label: t('home.startWorkout'), icon: <PlayIcon /> },
    { to: '/progress/log', label: t('home.logWeight'), icon: <ScaleIcon /> },
  ]
  return (
    <section>
      {/* Kept for screen readers; the icons and labels speak for themselves on screen. */}
      <h2 className="sr-only">{t('home.quickActions')}</h2>
      <div className="grid grid-cols-3 gap-2.5">
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="glass flex flex-col items-center gap-2 rounded-[1.5rem] px-1.5 py-3.5 text-center text-sm font-semibold press"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-tint text-accent-ink">
              {action.icon}
            </span>
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  )
}

function ScheduleCard({ routine, today }: { routine: Routine | null; today: string }) {
  if (!routine) {
    return (
      <CardLink to="/training/routines" label={t('home.schedule')}>
        <Hint title={t('home.noSchedule')} description={t('home.noScheduleHint')} />
      </CardLink>
    )
  }

  return (
    <CardLink to={`/training/routines/${routine.id}`} label={t('home.schedule')}>
      <span className="-mt-2 text-sm text-secondary">{routine.name}</span>
      {routine.days.length === 0 ? (
        <span className="font-semibold">{t('home.noDays')}</span>
      ) : routine.scheduleMode === 'weekly' ? (
        <ol className="grid grid-cols-7 gap-1">
          {weekSlots(routine, today).map((slot, weekday) => (
            <li
              key={WEEKDAY_KEYS[weekday]}
              aria-current={slot.isCurrent ? 'date' : undefined}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-control px-0.5 py-2 text-center ${
                slot.isCurrent ? 'bg-accent text-accent-fg' : ''
              }`}
            >
              <span className={`text-xs ${slot.isCurrent ? 'font-bold' : 'text-secondary'}`}>
                {t(`weekdayShort.${WEEKDAY_KEYS[weekday]!}`)}
              </span>
              {/* Never split a word: a word too long for the column ends in "…" instead. */}
              <span
                className={`line-clamp-2 w-full text-xs text-ellipsis ${
                  slot.isCurrent ? 'font-bold' : slot.isRest ? 'text-secondary' : 'font-semibold'
                }`}
              >
                {slot.day?.name ?? t('home.rest')}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <ol className="flex flex-col divide-y divide-border">
          {rotationSlots(routine).map((slot, position) => (
            <li key={slot.day!.id} className="flex min-h-9 items-center justify-between gap-3 text-sm">
              <span className={`min-w-0 truncate ${slot.isRest ? 'text-secondary' : 'font-semibold'}`}>
                {position + 1}. {slot.day!.name}
              </span>
              {slot.isCurrent && (
                <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-fg">
                  {t('home.next')}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </CardLink>
  )
}

function LastWorkoutCard({ session }: { session: WorkoutSession | null }) {
  if (!session) {
    return (
      <CardLink to="/training/history" label={t('home.lastWorkout')}>
        <Hint title={t('home.noWorkouts')} />
      </CardLink>
    )
  }

  // Half-width card: duration and sets only; reps and volume are on the detail screen
  // (docs/glass-ui-design.md, 4.6).
  const totals = workoutTotals(session.exercises)
  const stats = [
    { label: t('history.duration'), value: formatDuration((session.endedAt ?? session.startedAt) - session.startedAt) },
    { label: t('history.sets'), value: String(totals.sets) },
  ]
  return (
    <CardLink to={`/training/history/${session.id}`} label={t('home.lastWorkout')}>
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 text-lg leading-snug font-bold break-words">{session.title}</span>
        <span className="text-xs text-secondary">{formatLongDate(session.date)}</span>
      </span>
      <dl className="grid grid-cols-2 gap-2">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-xs text-secondary">{stat.label}</dt>
            <dd className="text-sm font-semibold">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </CardLink>
  )
}

function WeightCard({ log }: { log: BodyWeightLog | null }) {
  const unit = useUnits().weight
  return (
    <CardLink to="/progress" label={t('home.latestWeight')}>
      {log ? (
        <span className="flex flex-col">
          <span className="text-2xl font-bold">
            {formatWeightValue(log.weightKg, unit)} <span className="text-base font-semibold">{unit}</span>
          </span>
          <span className="text-xs text-secondary">{formatLongDate(log.date)}</span>
        </span>
      ) : (
        <Hint title={t('home.noWeight')} />
      )}
    </CardLink>
  )
}

/** Shown when the last backup is old (docs/phase-6-plan.md, Q2); how old is set in Settings. */
function BackupReminderCard({ reminder }: { reminder: Extract<BackupReminder, { due: true }> }) {
  return (
    <CardLink to="/profile/settings" label={t('home.backupTitle')}>
      <Hint
        title={
          reminder.neverExported
            ? t('home.backupNever')
            : `${t('home.backupLast')} ${reminder.daysSince} ${t('home.backupDaysAgo')}`
        }
        description={t('home.backupHint')}
      />
    </CardLink>
  )
}
