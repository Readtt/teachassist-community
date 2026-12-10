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

  // Follow the server's value when it changes (another tab, a later page), unless
  // our own optimistic change is still in flight.
  const [serverValue, setServerValue] = useState(studentAnonymity);
  if (studentAnonymity !== serverValue) {
    setServerValue(studentAnonymity);
    if (!isPending) setChecked(studentAnonymity);
  }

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
            next ? `Anonymous in ${code}` : `No longer anonymous in ${code}`,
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
        Anonymity setting for {code}
      </TooltipContent>
    </Tooltip>
  );
}
