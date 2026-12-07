"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Github } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { type z } from "zod";
import { loginSchema } from "~/common/types/client-login";
import { Button } from "~/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import { authClient } from "~/lib/auth-client";
import { schoolIdentifierToAcronym, studentIdToEmail } from "~/lib/utils";
import Logo from "../_components/logo";
import { doesUserExistByEmail } from "./actions";

const MAX_SCHOOLS_SHOWN = 10;

export default function Login({
  TRUSTED_SCHOOLS,
}: {
  TRUSTED_SCHOOLS: string[];
}) {
  const router = useRouter();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      studentId: "",
      password: "",
    },
  });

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
    <main className="flex min-h-svh items-center">
      <div className="container px-5 lg:px-8 xl:px-24">
        <div className="grid lg:grid-cols-2">
          <div className="relative py-8 lg:py-10">
            <div className="mx-auto my-auto flex h-full w-full max-w-md flex-col justify-center gap-4 sm:p-6">
              <div className="mb-6 flex flex-col items-center gap-2 text-center">
                <Logo className="h-8 w-8" />
                <h1 className="text-xl font-bold">Teachassist Community</h1>
                <p className="text-muted-foreground text-sm">
                  Sign in to see your grades and class averages.
                </p>
                <p className="text-muted-foreground text-sm italic">
                  All rankings are anonymous — no names shown.
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="studentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Number</FormLabel>
                        <FormControl>
                          <Input
                            autoComplete="username"
                            inputMode="numeric"
                            required
                            placeholder="123456789"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your 9-digit YRDSB student number
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            autoComplete="current-password"
                            required
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Teachassist password
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-muted-foreground text-sm">
                    This independent app signs in to Teachassist for you and
                    stores your encrypted password for future grade syncs. You
                    can also use the{" "}
                    <a
                      className="text-foreground underline underline-offset-2"
                      href="https://ta.yrdsb.ca/"
                    >
                      official Teachassist portal
                    </a>
                    .
                  </p>
                  {form.formState.errors.root && (
                    <p
                      role="alert"
                      className="text-sm font-medium text-red-700 dark:text-red-400"
                    >
                      {form.formState.errors.root.message}
                    </p>
                  )}
                  <Button
                    isLoading={form.formState.isSubmitting}
                    type="submit"
                    variant={"highlight"}
                    className="w-full"
                  >
                    Sign in
                  </Button>
                </form>
              </Form>

              <a
                href="https://github.com/Readtt/teachassist-community"
                className="text-muted-foreground hover:text-foreground inline-flex items-center justify-center gap-2 text-xs"
              >
                <Github aria-hidden className="size-4" />
                View on GitHub
              </a>

              {TRUSTED_SCHOOLS.length > 0 && (
                <div className="text-muted-foreground space-y-1 text-center text-xs">
                  <p>
                    Trusted by students from {TRUSTED_SCHOOLS.length}+ schools:
                  </p>
                  <ul className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-1">
                    {shownSchools.map((school) => (
                      <li key={school} className="bg-muted rounded px-2 py-0.5">
                        {schoolIdentifierToAcronym(school)}
                      </li>
                    ))}
                    {remainingSchools > 0 && (
                      <li className="bg-muted rounded px-2 py-0.5">
                        +{remainingSchools} more
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="bg-background/70 relative hidden h-full max-h-screen overflow-clip rounded-md border lg:block">
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <div className="absolute top-0 -left-4 h-32 w-64 rounded-full bg-purple-500/70 blur-3xl" />
              <div className="absolute top-2 left-48 h-24 w-48 rounded-full bg-blue-500/70 blur-3xl" />
              <div className="absolute top-0 right-32 h-32 w-64 rounded-full bg-pink-500/70 blur-3xl" />
              <div className="absolute bottom-32 -left-8 h-48 w-72 rounded-full bg-green-500/70 blur-3xl" />
              <div className="absolute right-16 -bottom-8 h-40 w-80 rounded-full bg-yellow-500/70 blur-3xl" />
            </div>
            <div className="flex h-full flex-col items-center justify-center space-y-4 p-8 text-center">
              <h2 className="text-4xl font-bold tracking-tight">
                Welcome to Teachassist Community!
              </h2>
              <div className="max-w-md space-y-4">
                <p className="text-muted-foreground text-lg">
                  Track your grades, view class averages, and compare your
                  performance with other students - all in one place.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
