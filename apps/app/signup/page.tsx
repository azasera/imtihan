import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ExternalLinkIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { isAuthenticated } from "@/lib/auth-server"
import { siteConfig } from "@/lib/site-config"

const STEPS = [
  "Minta administrator E-Imtihan membuatkan akun dengan alamat email Anda.",
  "Gunakan email dan kata sandi awal dari administrator untuk masuk lewat halaman login.",
  "Lupa atau ingin mengganti kata sandi? Hubungi administrator untuk mengatur ulang.",
] as const

export default async function SignupPage() {
  if (await isAuthenticated()) redirect("/account/")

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
          <CardTitle className="text-lg">Pendaftaran Mandiri Ditutup</CardTitle>
          <CardDescription>
            Akun {siteConfig.name} dibuat oleh administrator madrasah.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="space-y-3">
            {STEPS.map((step, index) => (
              <li
                className="flex gap-3 text-sm leading-relaxed text-muted-foreground"
                key={step}
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Pengajar dan staf yang sudah masuk di SiPAKSa iCentre tidak perlu mendaftar;
            E-Imtihan terbuka otomatis dari portal.
          </p>
          <a
            className={buttonVariants({
              variant: "outline",
              className: "w-full gap-2",
            })}
            href="https://icentresmart.my.id"
            rel="noopener noreferrer"
            target="_blank"
          >
            Buka SiPAKSa iCentre
            <ExternalLinkIcon className="size-4" />
          </a>
        </CardContent>
        <CardFooter className="justify-center border-t py-3">
          <p className="text-center text-xs text-muted-foreground">
            Sudah memiliki akun?{" "}
            <Link
              className="font-medium text-foreground underline underline-offset-4"
              href="/login"
            >
              Masuk di sini
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  )
}
