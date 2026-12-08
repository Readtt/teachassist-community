"use client";

import { BookIcon, GlobeIcon, Loader2, SchoolIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { z } from "zod";
import type { leaderboardModes } from "~/common/types/leaderboard-modes";
import { leaderboardHref } from "~/lib/leaderboard-navigation";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";

export default function ModeSwitch({
  defaultValue,
  extra,
}: {
  defaultValue: z.infer<typeof leaderboardModes>;
  extra: {
    code: string;
    school: string;
  };
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<string | undefined>();

  const navigate = (mode: (typeof tabs)[number]["value"]) => {
    setIsLoading(mode);
    router.push(leaderboardHref(mode, extra.code, extra.school));
  };

  const tabs = [
    { value: "class", icon: <BookIcon className="h-4 w-4" />, label: "Class" },
    {
      value: "school",
      icon: <SchoolIcon className="h-4 w-4" />,
      label: "School",
    },
    {
      value: "global",
      icon: <GlobeIcon className="h-4 w-4" />,
      label: "Global",
    },
  ] as const;

  return (
    <Tabs value={defaultValue}>
      <TabsList>
        {tabs.map(({ value, icon, label }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="cursor-pointer"
            onClick={() => {
              if (value !== defaultValue) navigate(value);
            }}
          >
            <div className="flex items-center gap-1">
              {icon} {label}
              {isLoading === value && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
            </div>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
