"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, CircleAlert, GithubIcon, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";
import { loginSchema } from "~/common/types/client-login";
import { LogoMark } from "~/components/brand";
import { Button, buttonVariants } from "~/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import { authClient } from "~/lib/auth-client";
import { cn, schoolIdentifierToAcronym, studentIdToEmail } from "~/lib/utils";
import { doesUserExistByEmail } from "./actions";

const GITHUB_URL = "https://github.com/Readtt/teachassist-community";
const TEACHASSIST_URL = "https://ta.yrdsb.ca/";
const MAX_SCHOOLS_SHOWN = 6;

// Sign-in talks to Teachassist and syncs marks before it returns, so say what is happening.
const PROGRESS = [
  "Checking your account…",
  "Signing in to Teachassist…",
  "Fetching your marks…",
  "Almost there…",
];

export default function Login({
  TRUSTED_SCHOOLS,
}: {
  TRUSTED_SCHOOLS: string[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { studentId: "", password: "" },
  });
  const submitting = form.formState.isSubmitting;
  const rootError = form.formState.errors.root;

  useEffect(() => {
    if (!submitting) return setStep(0);
    const id = setInterval(
      () => setStep((s) => Math.min(s + 1, PROGRESS.length - 1)),
      3500,
    );
    return () => clearInterval(id);
  }, [submitting]);

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    form.clearErrors("root");
    try {
      const email = studentIdToEmail(values.studentId);
      const userExists = await doesUserExistByEmail(email);
      const { error } = userExists
        ? await authClient.signIn.email({ email, password: values.password })
        : await authClient.signUp.email({
            email,
            password: values.password,
            name: values.studentId,
            taPassword: values.password,
            studentId: values.studentId,
          });

      if (error) {
        form.setError("root", {
          message: error.message ?? "Sign-in failed. Please try again.",
        });
        return;
      }

      router.replace(userExists ? "/" : "/?created=true");
      router.refresh();
    } catch {
      form.setError("root", {
        message: "Could not reach the sign-in service. Please try again.",
      });
    }
  }

  const shownSchools = TRUSTED_SCHOOLS.slice(0, MAX_SCHOOLS_SHOWN);
  const remainingSchools = TRUSTED_SCHOOLS.length - shownSchools.length;

  return (
    <div className="bg-background flex min-h-svh flex-col">
      <header className="flex h-16 items-center justify-between px-4 sm:px-6">
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <LogoMark className="size-7" />
          <span className="max-sm:sr-only">TA Community</span>
        </span>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <GithubIcon aria-hidden /> GitHub
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center px-6 pt-[8vh] pb-12 sm:pt-[12vh]">
        <div className="w-full max-w-[320px]">
          <h1 className="text-center text-[28px] leading-tight font-semibold tracking-tight sm:-mx-12 sm:text-[32px] sm:whitespace-nowrap">
            Log in to TA Community
          </h1>
          <p className="text-muted-foreground mt-2 text-center text-sm text-balance">
            See your Teachassist marks and where you rank, anonymously.
          </p>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-8 flex flex-col gap-3"
              noValidate
            >
              <FormField
                control={form.control}
                name="studentId"
                render={({ field, fieldState }) => (
                  <FormItem className="gap-1.5">
                    <FormLabel className="sr-only">Student number</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="username"
                        inputMode="numeric"
                        maxLength={9}
                        placeholder="Student number"
                        // A rejected sign-in outlines both fields, like a validation error.
                        aria-invalid={!!fieldState.error || !!rootError}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-[13px]" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem className="gap-1.5">
                    <FormLabel className="sr-only">
                      Teachassist password
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        autoComplete="current-password"
                        placeholder="Teachassist password"
                        aria-invalid={!!fieldState.error || !!rootError}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-[13px]" />
                  </FormItem>
                )}
              />
              {form.formState.errors.root && (
                <p
                  role="alert"
                  className="text-destructive flex items-start gap-1.5 text-[13px]"
                >
                  <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
                  {form.formState.errors.root.message}
                </p>
              )}
              <Button type="submit" isLoading={submitting} className="w-full">
                {submitting ? PROGRESS[step] : "Continue"}
              </Button>
            </form>
          </Form>

          <div className="my-6 border-t" />

          <a
            href={TEACHASSIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Open the official Teachassist <ArrowUpRight aria-hidden />
          </a>

          <p className="text-muted-foreground mt-6 text-center text-[13px]">
            New here? Signing in creates your account.
          </p>
          <p className="text-muted-foreground mt-3 text-center text-xs text-balance">
            <Lock aria-hidden className="-mt-0.5 mr-1 inline size-3.5" />
            An independent app. Your password is encrypted and only used to sync
            your marks.
          </p>
        </div>
      </main>

      <footer className="text-muted-foreground flex flex-col items-center gap-3 px-6 pb-8 text-xs">
        {TRUSTED_SCHOOLS.length > 0 && (
          <div className="flex flex-col items-center gap-2">
            <p>Used by students at {TRUSTED_SCHOOLS.length} schools</p>
            <ul className="flex max-w-md flex-wrap justify-center gap-1.5">
              {shownSchools.map((school) => (
                <li
                  key={school}
                  className="bg-secondary text-foreground rounded-full px-2 py-0.5"
                >
                  {schoolIdentifierToAcronym(school)}
                </li>
              ))}
              {remainingSchools > 0 && (
                <li className="bg-secondary rounded-full px-2 py-0.5">
                  +{remainingSchools} more
                </li>
              )}
            </ul>
          </div>
        )}
        <nav aria-label="Links" className="flex gap-3">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            Open source
          </a>
          <a
            href={TEACHASSIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            Teachassist
          </a>
        </nav>
      </footer>
    </div>
  );
}
