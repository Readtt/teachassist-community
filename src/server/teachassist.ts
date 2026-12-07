import "server-only";

import { load } from "cheerio";
import { and, eq, notInArray, or, sql } from "drizzle-orm";
import makeFetchCookie from "fetch-cookie";
import { headers } from "next/headers";
import fetch from "node-fetch";
import { v4 as uuidv4 } from "uuid";
import type { Course, LoginTA } from "~/common/types/teachassist";
import type { Session } from "~/lib/auth-client";
import { decryptPassword } from "~/lib/crypto";
import { auth } from "./auth";
import { db } from "./db";
import { course, user } from "./db/schema";
import { tryCatch } from "./helpers";

const TA_LOGIN_URL = "https://ta.yrdsb.ca/live/index.php";

export async function loginTA(
  studentId?: string,
  password?: string,
): Promise<LoginTA> {
  if (!studentId || !password)
    throw new Error("Invalid student number or password, empty");

  // One cookie jar per login so concurrent syncs never share a Teachassist session.
  const fetchCookie = makeFetchCookie(
    fetch,
    new makeFetchCookie.toughCookie.CookieJar(),
    false,
  );

  // Teachassist rejects credentials in the query string (HTTP 403), so send them as a form body.
  const loginResponse = await tryCatch(
    fetchCookie(TA_LOGIN_URL, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "user-agent": "Mozilla/5.0 (compatible; TeachassistCommunity/1.0)",
      },
      body: new URLSearchParams({
        username: studentId,
        password,
        submit: "Login",
        subject_id: "0",
      }).toString(),
      signal: AbortSignal.timeout(20_000),
    }),
  );

  if (loginResponse.error || !loginResponse.data.ok) {
    throw new Error("Teachassist is currently unavailable");
  }

  const html = await loginResponse.data.text();

  if (!html.includes("Student Reports")) {
    throw new Error("Invalid student number or password");
  }

  return {
    html,
  };
}

export default async function syncTA({
  bypassLimit,
  html,
  manualSession,
  manualDecryptedCredentials,
}: {
  bypassLimit?: boolean;
  html?: string;
  manualSession?: Session | null;
  manualDecryptedCredentials?: {
    studentId: string;
    password: string;
  };
}) {
  try {
    let userFilter;

    if (manualDecryptedCredentials) {
      userFilter = eq(user.studentId, manualDecryptedCredentials.studentId);
    } else {
      const session =
        manualSession ??
        (await auth.api.getSession({ headers: await headers() }));
      if (!session)
        throw new Error("You must be logged in to perform this action.");

      // Resolve by account id: only ever sync the signed-in student's own row.
      userFilter = eq(user.id, session.user.id);
    }

    const [existingUser] = await db.select().from(user).where(userFilter);

    if (!existingUser) throw new Error("Could not find your student account.");
    const studentId = existingUser.studentId;

    const lastSynced = existingUser.lastSyncedAt;
    const now = new Date();

    if (lastSynced && !bypassLimit) {
      const twelveHoursAgo = new Date();
      twelveHoursAgo.setHours(now.getHours() - 12);

      if (lastSynced > twelveHoursAgo) {
        const nextAllowedSync = new Date(
          lastSynced.getTime() + 12 * 60 * 60 * 1000,
        );
        const diffMs = nextAllowedSync.getTime() - now.getTime();

        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        throw new Error(
          `You can only sync once every 12 hours. Try again in ${hours}h ${minutes}m.`,
        );
      }
    }

    const payload = html
      ? { html }
      : {
          studentId,
          password:
            manualDecryptedCredentials?.password ??
            decryptPassword(existingUser.taPassword),
        };

    const { data: courses, error } = await tryCatch(getTAReports(payload));
    if (error) throw error;

    const userId = existingUser.id;
    const nowISO = now.toISOString();

    const updates: {
      code: string;
      previousMark: string | null;
      newMark: string | null;
    }[] = [];
    await db.transaction(async (trx) => {
      // Delete outdated courses
      await trx
        .delete(course)
        .where(
          and(
            eq(course.userId, userId),
            or(
              sql`(${course.times}->>'endTime')::timestamptz < ${nowISO}::timestamptz`,
              sql`(${course.times}->>'startTime')::timestamptz > ${nowISO}::timestamptz`,
            ),
          ),
        );

      const newCourseCodes = courses.map((c) => c.code);

      // Delete courses for the user that are NOT in the new course code list
      if (newCourseCodes.length > 0) {
        await trx
          .delete(course)
          .where(
            and(
              eq(course.userId, userId),
              notInArray(course.code, newCourseCodes),
            ),
          );
      } else {
        // If no courses found in the new scrape, remove all for user
        await trx.delete(course).where(eq(course.userId, userId));
      }

      for (const c of courses) {
        const [existingCourse] = await trx
          .select()
          .from(course)
          .where(
            and(
              eq(course.code, c.code),
              eq(course.schoolIdentifier, c.schoolIdentifier),
              eq(course.userId, userId),
            ),
          );

        const courseId = existingCourse?.id ?? uuidv4();

        if (existingCourse) {
          const previousMark = existingCourse.overallMark;
          const newMark = c.overallMark?.toString() ?? null;
          if (previousMark !== newMark)
            updates.push({
              code: c.code,
              previousMark,
              newMark,
            });

          await trx
            .update(course)
            .set({
              code: c.code,
              name: c.name ?? existingCourse.name,
              block: c.block.toString(),
              room: c.room,
              times: c.times,
              overallMark: (
                c.overallMark ?? existingCourse.overallMark
              )?.toString(),
              isFinal: c.isFinal,
              isMidterm: c.isMidterm,
              link: c.link ?? existingCourse.link,
              schoolIdentifier: c.schoolIdentifier,
            })
            .where(eq(course.id, courseId));
        } else {
          await trx.insert(course).values({
            id: courseId,
            code: c.code,
            name: c.name,
            block: c.block.toString(),
            room: c.room,
            times: c.times,
            overallMark: c.overallMark?.toString(),
            isFinal: c.isFinal,
            isMidterm: c.isMidterm,
            link: c.link,
            schoolIdentifier: c.schoolIdentifier,
            userId,
          });
        }

        await trx
          .update(user)
          .set({ lastSyncedAt: new Date() })
          .where(eq(user.id, userId));
      }
    });

    return { data: { success: true, updates } };
  } catch (e) {
    if (e instanceof Error) {
      return { error: e.message };
    }

    return {
      error: "There was an unexpected error while syncing",
    };
  }
}

async function getTAReports({
  studentId,
  password,
  html,
}: {
  studentId?: string;
  password?: string;
  html?: string;
}): Promise<Course[]> {
  const hasCredentials = studentId && password;
  const hasHtml = !!html;

  if (!(hasCredentials || hasHtml) || (hasCredentials && hasHtml)) {
    throw new Error(
      "You must provide either both studentId and password, or just html.",
    );
  }

  let htmlContent: string;

  if (html) {
    htmlContent = html;
  } else {
    const { data, error } = await tryCatch(loginTA(studentId, password));
    if (error) throw error;
    htmlContent = data.html;
  }

  const $ = load(htmlContent);
  const courses: Course[] = [];

  for (const elem of $(".green_border_message div table tr")) {
    try {
      const link = $(elem).find("a").attr("href") ?? null;
      const courseData = $(elem)
        .text()
        .split("\n")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      if (
        courseData.length <= 3 ||
        !courseData[1] ||
        courseData[1].includes("Course Name")
      )
        continue;

      const [courseInfo, blockInfo, rawStartTime, timeInfo, mark] = courseData;

      const [rawCode, rawName] = courseInfo?.split(" : ") ?? [];
      const { code, schoolIdentifier: possibleSchoolIdentifier } = parseCode(
        rawCode?.replace(":", "").trim() ?? "",
      );
      const schoolIdentifier =
        possibleSchoolIdentifier ??
        $(".red_border_message h2").first().text().trim();
      const name = rawName ?? null;
      const startTime = new Date(rawStartTime?.split("~")[0]?.trim() ?? "");
      const hasDropped = timeInfo?.includes("Dropped on");
      const rawBlock = blockInfo
        .replace("Block: ", "")
        .trim()
        .split(" - ")[0]
        ?.trim();
      const block = Number(rawBlock?.replace(/[^0-9]/g, ""));
      const room = blockInfo.split("rm. ")[1];

      const endTime = new Date(
        (hasDropped
          ? timeInfo?.split("Dropped")[0]?.trim()
          : timeInfo?.trim()) ?? "",
      );

      const droppedTime = new Date(
        (hasDropped ? timeInfo?.split("Dropped on")[1]?.trim() : null) ?? "",
      );

      const markInfo = getMark(mark);

      if (
        !code ||
        !startTime ||
        !endTime ||
        !block ||
        !room ||
        !schoolIdentifier
      )
        continue;

      const course: Course = {
        code,
        name,
        block,
        room,
        times: {
          startTime,
          endTime,
          droppedTime,
        },
        ...markInfo,
        link,
        schoolIdentifier,
      };

      courses.push(course);
    } catch {}
  }

  function parseCode(input: string) {
    const trimmed = input.trim();

    // Split on " - " but allow multiple parts
    const parts = trimmed.split(" - ").map((s) => s.trim());

    if (parts.length > 1) {
      const code = parts.pop(); // last part is always the course code
      const schoolIdentifier = parts.join(" - "); // re-join the rest
      return { schoolIdentifier, code };
    }

    // Just a standalone course code
    return { schoolIdentifier: null, code: trimmed };
  }

  function getMark(rawMark?: string) {
    if (!rawMark)
      return { overallMark: null, isFinal: false, isMidterm: false };

    const cleanMark = rawMark.replace(/\s/g, "");
    const patterns = [
      { key: "FINALMARK:", isFinal: true, isMidterm: false },
      { key: "currentmark=", isFinal: false, isMidterm: false },
      { key: "MIDTERMMARK:", isFinal: false, isMidterm: true },
    ];

    for (const { key, isFinal, isMidterm } of patterns) {
      if (cleanMark.includes(key)) {
        const splitMark = cleanMark.split(key);
        const markPart = splitMark[1]?.split("%")[0];
        if (markPart !== undefined) {
          const overallMark = parseFloat(markPart);
          return { overallMark, isFinal, isMidterm };
        }
      }
    }

    return { overallMark: null, isFinal: false, isMidterm: false };
  }

  return courses;
}
