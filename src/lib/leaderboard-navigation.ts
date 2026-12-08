export function leaderboardHref(mode: "class" | "school" | "global", code: string, school: string) {
  return `/leaderboard/${mode}/${encodeURIComponent(code)}?${new URLSearchParams({ school })}`;
}

export function leaderboardPage(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
