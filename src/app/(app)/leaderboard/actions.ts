"use server";

import { revalidatePath } from "next/cache";
import { setCourseAnonymity } from "~/server/queries";

export async function setCourseAnonymityFromClient(
  code: string,
  school: string,
  isAnonymous: boolean,
) {
  const result = await setCourseAnonymity(code, school, isAnonymous);
  if (result.data) revalidatePath("/leaderboard", "layout");
  return result;
}
