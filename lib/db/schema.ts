import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  date,
  jsonb,
  primaryKey,
  boolean,
} from "drizzle-orm/pg-core";

// ─── NextAuth tables (DrizzleAdapter expected shape) ────────────────────────

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  // App-specific fields:
  identityStatement: text("identity_statement"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => ({
    pk: primaryKey({ columns: [account.provider, account.providerAccountId] }),
  })
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => ({
    pk: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
);

// ─── App tables ─────────────────────────────────────────────────────────────

/**
 * Stored event from a calendar pull. Snapshotted at ritual time so the user
 * can review past weeks even if the source calendar changes.
 */
export type CalendarEvent = {
  id: string;
  title: string;
  start: string; // ISO
  end: string; // ISO
  isAllDay: boolean;
  starred?: boolean;
  dismissed?: boolean;
};

export type RetroItem = { id: string; text: string };

export type Priority = {
  id: string;
  title: string;
  identityTag?: string;
  firstAction: string; // The 2-min rule action
};

export const weeks = pgTable("week", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // Always normalised to a Monday in the user's perceived week.
  weekStart: date("week_start").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),

  // Reflection
  retroWins: jsonb("retro_wins").$type<RetroItem[]>().default([]).notNull(),
  retroFriction: jsonb("retro_friction").$type<RetroItem[]>().default([]).notNull(),
  retroLearnings: jsonb("retro_learnings").$type<RetroItem[]>().default([]).notNull(),

  // Identity check-in for this week
  identityReflection: text("identity_reflection"),

  // Plan
  priorities: jsonb("priorities").$type<Priority[]>().default([]).notNull(),

  // Snapshot of the calendar at the time the ritual ran
  calendarEventsSnapshot: jsonb("calendar_events_snapshot")
    .$type<CalendarEvent[]>()
    .default([])
    .notNull(),

  // Ritual lifecycle
  ritualCompletedAt: timestamp("ritual_completed_at"),
});

export const habits = pgTable("habit", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  // "I will [behaviour] at [time] in [location]" OR "After I [habit], I will..."
  implementationIntention: text("implementation_intention").notNull(),
  targetDaysPerWeek: integer("target_days_per_week").default(7).notNull(),
  archived: boolean("archived").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const habitCompletions = pgTable(
  "habit_completion",
  {
    habitId: uuid("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    date: date("date").notNull(), // YYYY-MM-DD
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.habitId, t.date] }),
  })
);

// ─── Type exports ───────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type Week = typeof weeks.$inferSelect;
export type NewWeek = typeof weeks.$inferInsert;
export type Habit = typeof habits.$inferSelect;
export type NewHabit = typeof habits.$inferInsert;
export type HabitCompletion = typeof habitCompletions.$inferSelect;
