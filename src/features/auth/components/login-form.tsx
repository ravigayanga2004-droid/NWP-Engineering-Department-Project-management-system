"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { loginSchema, type LoginValues } from "../schemas";

type LoginLabels = {
  email: string;
  password: string;
  signIn: string;
  signingIn: string;
  signInError: string;
  passwordVerified: string;
};

const inputClass =
  "h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

export function LoginForm({ labels }: { labels: LoginLabels }) {
  const [result, setResult] = useState<"error" | "success" | null>(null);
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = handleSubmit(async (values) => {
    setResult(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword(values);
      setResult(error || !data.session ? "error" : "success");
    } catch {
      setResult("error");
    } finally {
      resetField("password");
    }
  }, () => setResult("error"));

  return (
    <form method="post" noValidate onSubmit={submit} className="grid gap-4">
      <div className="grid gap-1">
        <label htmlFor="login-email" className="text-sm font-medium">
          {labels.email}
        </label>
        <input
          {...register("email")}
          id="login-email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={Boolean(errors.email)}
          className={inputClass}
        />
      </div>

      <div className="grid gap-1">
        <label htmlFor="login-password" className="text-sm font-medium">
          {labels.password}
        </label>
        <input
          {...register("password")}
          id="login-password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(errors.password)}
          className={inputClass}
        />
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? labels.signingIn : labels.signIn}
      </Button>

      {result === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {labels.signInError}
        </p>
      )}

      {result === "success" && (
        <p role="status" className="text-sm">
          {labels.passwordVerified}
        </p>
      )}
    </form>
  );
}