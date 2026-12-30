import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";

async function LoginCard() {
  const [common, auth] = await Promise.all([
    getTranslations("common"),
    getTranslations("auth"),
  ]);

  return (
    <section className="grid w-full max-w-[400px] gap-6 rounded-lg border bg-card p-6 shadow-sm">
      <header className="grid justify-items-center gap-2 text-center">
        <Image
          src="/branding/placeholders/nwp-emblem-225.png"
          width={40}
          height={40}
          alt=""
        />
        <h1 className="text-lg font-semibold">{common("appName")}</h1>
        <p className="text-sm text-muted-foreground">
          {common("departmentName")}
        </p>
      </header>

      <LoginForm
        labels={{
          email: auth("email"),
          password: auth("password"),
          signIn: auth("signIn"),
          signingIn: auth("signingIn"),
          signInError: auth("signInError"),
          passwordVerified: auth("passwordVerified"),
        }}
      />

      <p className="text-center text-xs text-muted-foreground">
        {auth("loginHelp")}
      </p>
    </section>
  );
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted/40 p-6">
      <Suspense fallback={null}>
        <LoginCard />
      </Suspense>
    </main>
  );
}