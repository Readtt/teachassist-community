import type { Metadata } from "next";
import { safeDecode } from "~/lib/utils";
import { RankingsView } from "../../_components/rankings-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `${safeDecode(code)} leaderboard` };
}

export default function Page(props: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ page?: string | string[]; school?: string }>;
}) {
  return <RankingsView mode="school" {...props} />;
}
