import "server-only";

import { and, eq, like, sql } from "drizzle-orm";
import { cache } from "react";
import type { z } from "zod";
import type { leaderboardModes } from "~/common/types/leaderboard-modes";
import { classCodeToGlobalCode } from "~/lib/utils";
import { db } from "./db";
import { course, user } from "./db/schema";
import { getSession, requireSession } from "./session";

export async function setCourseAnonymity(
  code: string,
  school: string,
  isAnonymous: boolean,
) {
  const session = await getSession();
  if (!session)
    return { error: "Sign in to change your leaderboard settings." };
  if (typeof isAnonymous !== "boolean")
    return { error: "Invalid privacy setting." };

  const [updated] = await db
    .update(course)
    .set({ isAnonymous })
    .where(
      and(
        eq(course.userId, session.user.id),
        eq(course.code, code),
        eq(course.schoolIdentifier, school),
      ),
    )
    .returning({ isAnonymous: course.isAnonymous });

  return updated
    ? { data: updated }
    : { error: "You are not enrolled in this class." };
}

// TODO: change code so that it just shows courses that have at least one active user (current code works)
export async function searchClasses(q: string, page = 1, limit = 10) {
  await requireSession();

  const offset = (page - 1) * limit;

  // One result per class (code + school). A class matches when its code, school or any
  // student's course name matches, and its count covers every active student in it.
  const pattern = `%${q}%`;
  const matches = sql`bool_or(${course.code} ILIKE ${pattern} OR ${course.name} ILIKE ${pattern} OR ${course.schoolIdentifier} ILIKE ${pattern})`;
  const results = await db
    .select({
      code: course.code,
      // Prefer a name that matched the query, so the row shows why it matched.
      name: sql<
        string | null
      >`coalesce(max(${course.name}) filter (where ${course.name} ILIKE ${pattern}), max(${course.name}))`,
      schoolIdentifier: course.schoolIdentifier,
      students: sql<number>`count(distinct ${course.userId})::int`,
    })
    .from(course)
    .innerJoin(user, eq(course.userId, user.id))
    .where(eq(user.isActive, true))
    .groupBy(course.code, course.schoolIdentifier)
    .having(matches)
    // Fully ordered so pages never repeat or skip a class.
    .orderBy(course.code, course.schoolIdentifier)
    .limit(limit)
    .offset(offset);

  // Same groups as above, counted for pagination.
  const countResult = await db.execute(
    sql`
      SELECT COUNT(*) FROM (
        SELECT c.code, c.school_identifier
        FROM ${course} AS c
        INNER JOIN ${user} AS u ON c.user_id = u.id
        WHERE u.is_active = true
        GROUP BY c.code, c.school_identifier
        HAVING bool_or(
          c.code ILIKE ${pattern}
          OR c.name ILIKE ${pattern}
          OR c.school_identifier ILIKE ${pattern}
        )
      ) AS subquery;
    `,
  );

  const totalCount = parseInt((countResult?.[0]?.count ?? "0") as string);
  const totalPages = Math.ceil(totalCount / limit);

  return {
    results,
    totalPages,
    totalCount,
  };
}

const MARK_BUCKETS = [
  { from: 0, to: 50 },
  ...Array.from({ length: 10 }, (_, i) => ({
    from: 50 + i * 5,
    to: 55 + i * 5,
  })),
];

export async function getRankingsData({
  mode,
  code,
  school,
  page = 1,
  pageSize = 25,
}: {
  mode: z.infer<typeof leaderboardModes>;
  code: string;
  school: string;
  page?: number;
  pageSize?: number;
}) {
  const session = await requireSession();

  const offset = (page - 1) * pageSize;
  const globalCode = classCodeToGlobalCode(code);

  // --- Determine filter criteria based on selected leaderboard mode ---
  // Always filter for active users
  let whereClause;
  switch (mode) {
    case "class":
      whereClause = and(
        eq(course.code, code),
        eq(course.schoolIdentifier, school),
        eq(user.isActive, true),
      );
      break;
    case "school":
      whereClause = and(
        like(course.code, `%${globalCode}%`),
        eq(course.schoolIdentifier, school),
        eq(user.isActive, true),
      );
      break;
    case "global":
      whereClause = and(
        like(course.code, `%${globalCode}%`),
        eq(user.isActive, true),
      );
      break;
  }

  // --- Fetch relevant data concurrently ---
  const [studentCourse, allMarks, totalCountResult, rankedCourses] =
    await Promise.all([
      // Student's course record (no need to filter for isActive here, just for the current user)
      db.query.course.findFirst({
        where: (model, { eq, and }) =>
          and(
            eq(model.userId, session.user.id),
            eq(model.code, code),
            eq(model.schoolIdentifier, school),
          ),
      }),
      // All student marks for ranking calculations (only active users)
      db
        .select({ userId: course.userId, overallMark: course.overallMark })
        .from(course)
        .innerJoin(user, eq(course.userId, user.id))
        .where(whereClause),
      // Total number of students for pagination (only active users)
      db
        .select({ count: sql<number>`COUNT(*)` })
        .from(course)
        .innerJoin(user, eq(course.userId, user.id))
        .where(whereClause),
      // Paginated leaderboard with calculated rank and conditional anonymity (only active users)
      db
        .select({
          id: course.id,
          code: course.code,
          name: course.name,
          overallMark: course.overallMark,
          rank: sql<string>`RANK() OVER (ORDER BY ${course.overallMark} DESC NULLS LAST)`.as(
            "rank",
          ),
          studentId: sql<string>`CASE 
          WHEN ${course.isAnonymous} = FALSE AND ${user.id} = ${session.user.id}
          THEN ${user.studentId}
          ELSE NULL 
        END`.as("studentId"),
          // Lets the page mark the signed-in student's own row, even while they are anonymous.
          isMe: sql<boolean>`${course.userId} = ${session.user.id}`.as("isMe"),
          schoolIdentifier: course.schoolIdentifier,
          lastSyncedAt: user.lastSyncedAt,
          isFinal: course.isFinal,
          isMidterm: course.isMidterm,
        })
        .from(course)
        .leftJoin(user, eq(course.userId, user.id))
        .where(whereClause)
        // course.id breaks ties so tied marks never repeat or vanish across pages.
        .orderBy(sql`${course.overallMark} DESC NULLS LAST`, course.id)
        .limit(pageSize)
        .offset(offset),
    ]);

  // --- Calculate rank and average for the current student ---
  const sortedMarks = allMarks
    .filter((m) => m.overallMark !== null)
    .sort((a, b) => Number(b.overallMark) - Number(a.overallMark));

  // --- Emulate sql RANK function in js ---
  let studentRank = null;
  let currentRank = 1;
  let prevMark = null;
  let skip = 0;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  for (const [_, markObj] of sortedMarks.entries()) {
    const mark = Number(markObj.overallMark);

    if (prevMark !== null && mark === prevMark) {
      skip++;
    } else {
      currentRank += skip;
      skip = 1;
    }

    if (markObj.userId === session.user.id) {
      studentRank = currentRank;
      break;
    }

    prevMark = mark;
  }

  // Mark, rank and chart marker all come from the student's row in this scope, so a
  // school or district view opened from another section still shows their own mark.
  // sortedMarks is highest first, so this is the same row the rank above came from.
  const studentAverage =
    sortedMarks.find((m) => m.userId === session.user.id)?.overallMark ??
    studentCourse?.overallMark ??
    null;

  // --- Compute overall class/school/global average ---
  const { sum, count } = sortedMarks.reduce(
    (acc, c) => {
      acc.sum += Number(c.overallMark);
      acc.count += 1;
      return acc;
    },
    { sum: 0, count: 0 },
  );

  const average = count > 0 ? sum / count : null;

  // Marks grouped into 5-point buckets (below 50 shares one bucket) for the distribution chart.
  const distribution = MARK_BUCKETS.map(({ from, to }) => ({
    from,
    to,
    count: sortedMarks.filter((m) => {
      const mark = Number(m.overallMark);
      return mark >= from && (to === 100 ? mark <= to : mark < to);
    }).length,
  }));
  const totalCount = totalCountResult[0]?.count ?? 0;
  const maxPages = Math.max(1, Math.ceil(Number(totalCount) / pageSize));

  // --- Return formatted ranking data and student info ---
  return {
    data: {
      student: {
        average: studentAverage,
        rank: studentRank,
        isAnonymous: studentCourse?.isAnonymous,
      },
      average,
      rankings: rankedCourses,
      totalStudents: Number(totalCount),
      rankedStudents: sortedMarks.length,
      maxPages,
      distribution,
      className: studentCourse?.name ?? null,
    },
  };
}

async function loadUserClasses() {
  const session = await requireSession();

  const courses = await db.query.course.findMany({
    where: (model, { eq, and }) => and(eq(model.userId, session.user.id)),
  });

  courses.sort((a, b) => {
    const aIsNum = /^\d+$/.test(a.block);
    const bIsNum = /^\d+$/.test(b.block);

    if (aIsNum && bIsNum) {
      return parseInt(a.block) - parseInt(b.block);
    }
    if (aIsNum) return -1;
    if (bIsNum) return 1;

    return a.block.localeCompare(b.block);
  });

  return courses;
}

// Cached per request: the layout and the page both need the class list.
export const getUserClasses = cache(loadUserClasses);

export async function getLastSyncedAt(userId: string) {
  const [row] = await db
    .select({ lastSyncedAt: user.lastSyncedAt })
    .from(user)
    .where(eq(user.id, userId));
  return row?.lastSyncedAt ?? null;
}

// Where the signed-in student sits in each of their own classes (same code and school).
export async function getUserClassStandings() {
  const session = await requireSession();

  const rows = await db.execute<{
    id: string;
    rank: string;
    total: string;
  }>(sql`
    SELECT c.id,
      (SELECT COUNT(*) FROM ${course} AS o INNER JOIN ${user} AS u ON o.user_id = u.id
        WHERE u.is_active = true AND o.code = c.code AND o.school_identifier = c.school_identifier
          AND o.overall_mark > c.overall_mark) + 1 AS rank,
      (SELECT COUNT(*) FROM ${course} AS o INNER JOIN ${user} AS u ON o.user_id = u.id
        WHERE u.is_active = true AND o.code = c.code AND o.school_identifier = c.school_identifier
          AND o.overall_mark IS NOT NULL) AS total
    FROM ${course} AS c
    INNER JOIN ${user} AS me ON c.user_id = me.id
    WHERE c.user_id = ${session.user.id} AND me.is_active = true AND c.overall_mark IS NOT NULL
  `);

  return Object.fromEntries(
    rows.map((r) => [r.id, { rank: Number(r.rank), total: Number(r.total) }]),
  ) as Record<string, { rank: number; total: number }>;
}
