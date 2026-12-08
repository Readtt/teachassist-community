"use client";

import { useId, useState, useTransition } from "react";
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
  const id = useId();
  const [checked, setChecked] = useState(studentAnonymity);
  const [isPending, startTransition] = useTransition();

  // Flip immediately, then roll back if the server refuses.
  const handleToggle = (next: boolean) => {
    setChecked(next);
    startTransition(async () => {
      try {
        const result = await setCourseAnonymityFromClient(code, school, next);
        if (result.error) {
          setChecked(!next);
          toast.error(result.error);
        } else {
          toast.success(
            next
              ? "You're anonymous in this class"
              : "Your student number is now visible",
            {
              description: next
                ? "Others see a blurred ID next to your rank."
                : "Only in this class. Turn it off any time.",
            },
          );
        }
      } catch {
        setChecked(!next);
        toast.error("Couldn't save your setting. Try again.");
      }
    });
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <label
          htmlFor={id}
          className="bg-card hover:bg-secondary/60 flex h-10 cursor-pointer items-center justify-between gap-2.5 rounded-md border px-3 text-[13px] font-medium max-sm:w-full"
        >
          Anonymous
          <Switch
            id={id}
            onCheckedChange={handleToggle}
            checked={checked}
            disabled={isPending}
          />
        </label>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8}>
        Hide your student number on {code} leaderboards
      </TooltipContent>
    </Tooltip>
  );
}
