import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ExternalLinkIcon } from "lucide-react"

import { AuthForm } from "@/components/auth-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { isAuthenticated } from "@/lib/auth-server"
import { siteConfig } from "@/lib/site-config"

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/")

  const credentialsEnabled =
    process.env.NEXT_PUBLIC_EMAIL_PASSWORD_AUTH_ENABLED !== "false" ||
    process.env.E2E_EMAIL_PASSWORD_AUTH_ENABLED === "true"
  // Opt-in: tombol Google hanya tampil bila penyedianya benar-benar aktif.
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true"

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-sm border-border/80 shadow-md">
        <CardHeader className="items-center text-center">
          <Image
            alt={`Logo ${siteConfig.name}`}
            className="mx-auto mb-2 size-14 rounded-xl object-contain"
            height={56}
            priority
            src="/logo.png"
            width={56}
          />
          <CardTitle className="text-lg">Masuk ke {siteConfig.name}</CardTitle>
          <CardDescription>
            Gunakan akun E-Imtihan yang diberikan administrator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm
            credentialsEnabled={credentialsEnabled}
            googleEnabled={googleEnabled}
            mode="login"
          />
        </CardContent>
      </Card>

      <div className="w-full max-w-sm space-y-3 text-center text-xs text-muted-foreground">
        <Separator className="bg-border/70" />
        <p>
          Guru atau staf SiPAKSa?{" "}
          <a
            className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
            href="https://icentresmart.my.id"
            rel="noopener noreferrer"
            target="_blank"
          >
            Masuk lewat SiPAKSa iCentre
            <ExternalLinkIcon className="size-3" />
          </a>
        </p>
        <p>
          Belum punya akun?{" "}
          <Link
            className="font-medium text-foreground underline underline-offset-4"
            href="/signup"
          >
            Informasi pendaftaran
          </Link>
        </p>
      </div>
    </main>
  )
}
