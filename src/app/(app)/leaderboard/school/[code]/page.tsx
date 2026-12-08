import type { Metadata } from "next";
import { RankingsView } from "../../_components/rankings-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `${decodeURIComponent(code)} leaderboard` };
}

export default function Page(props: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ page?: string | string[]; school?: string }>;
}) {
  return <RankingsView mode="school" {...props} />;
}
