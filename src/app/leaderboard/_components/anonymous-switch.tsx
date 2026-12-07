"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "~/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { setCourseAnonymityFromClient } from "../actions";

export default function AnonymousSwitch({
  code,
  school,
  studentAnonymity,
}: {
  code: string;
  school: string;
  studentAnonymity: boolean;
}) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setLoading(true);

    try {
      const result = await setCourseAnonymityFromClient(code, school, checked);
      if (result.error) toast.error(result.error);
      else toast.success("Leaderboard setting saved.");
    } catch {
      toast.error("Could not save your leaderboard setting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1">
          <Switch
            onCheckedChange={handleToggle}
            aria-label="Anonymous for this class"
            checked={studentAnonymity}
            disabled={loading}
            className="data-[state=checked]:bg-blue-500"
          />
          <span>Anonymous</span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={10}>
        Toggle anonymity for this course code
      </TooltipContent>
    </Tooltip>
  );
}
