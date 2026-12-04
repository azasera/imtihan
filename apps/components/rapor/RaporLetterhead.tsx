"use client"

import * as React from "react"
import Image from "next/image"
import { getInstitutionHeader, getInstitutionLogos, type Institution } from "@/lib/rapor-utils"

interface RaporLetterheadProps {
  institution: Institution | string
  className?: string
}

/**
 * Komponen KOP Rapor resmi SiPAKSa / KOP ICT sesuai lembaga santri di bawah naungan
 * Pondok Pesantren Islamic Centre At-Tauhid (SDITA / SMPITA / SMAITA / MTA).
 *
 * Standar Baku Ukuran Font KOP ICT:
 * 1. PONDOK PESANTREN                         : 14 pt, Bold
 * 2. ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG : 14 pt, Bold
 * 3. Nama unit (SDITA/SMPITA/SMAITA/MTA)      : 12 pt, Bold
 * 4. NPSN (khusus sekolah)                    : 10 pt, Regular
 * 5. Alamat lengkap                           : 9 pt, Italic
 *
 * Aturan Teknis:
 * - Posisi tulisan        : Rata tengah
 * - Jarak antarbaris      : 1,0 (lineHeight: 1.0)
 * - Warna tulisan         : Hitam (#000000)
 * - Warna kertas          : Putih (#ffffff)
 * - Garis bawah KOP       : Garis ganda atau tebal (1–1,5 pt)
 * - Jarak garis dari alamat: 3–5 mm (paddingBottom: 4mm)
 */
export function RaporLetterhead({ institution, className = "" }: RaporLetterheadProps) {
  const header = getInstitutionHeader(institution)
  const logos = getInstitutionLogos(institution)

  return (
    <div
      className={`w-full text-center mb-4 relative ${className}`}
      style={{
        backgroundColor: "#ffffff",
        color: "#000000",
        borderBottom: "1.5pt solid #000000",
        paddingBottom: "4mm", // Jarak garis dari alamat 3–5 mm
        boxSizing: "border-box",
        position: "relative",
      }}
    >
      {/* Bagian Atas: Logo Kiri & Kanan mengapit Baris 1-4 */}
      <div className="relative flex items-center justify-center min-h-[64px] md:min-h-[72px]">
        {/* Logo Kiri: Pondok Pesantren Islamic Centre At-Tauhid */}
        <div className="absolute left-0 top-0 size-16 md:size-[72px] flex items-center justify-center">
          <Image
            src={logos.leftLogo}
            alt={logos.leftLogoAlt}
            width={72}
            height={72}
            className="size-16 md:size-[72px] object-contain shrink-0"
            priority
          />
        </div>

        {/* Teks Identitas Resmi Lembaga di Bawah Naungan Pesantren (Baris 1 - 4) */}
        <div
          className="w-full text-center space-y-0.5 px-16 md:px-20"
          style={{ textAlign: "center", lineHeight: 1.0 }}
        >
          {/* Baris 1: PONDOK PESANTREN (14 pt, Bold) */}
          <h2
            className="uppercase font-bold tracking-wide whitespace-nowrap"
            style={{
              fontSize: "14pt",
              fontWeight: "bold",
              lineHeight: 1.0,
              color: "#000000",
              margin: 0,
              whiteSpace: "nowrap",
            }}
          >
            {header.pesantrenTitle ?? "PONDOK PESANTREN"}
          </h2>

          {/* Baris 2: ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG (14 pt, Bold - 1 Baris) */}
          <h3
            className="uppercase font-bold whitespace-nowrap"
            style={{
              fontSize: "14pt",
              fontWeight: "bold",
              lineHeight: 1.0,
              color: "#000000",
              margin: 0,
              whiteSpace: "nowrap",
              letterSpacing: "-0.25px",
            }}
          >
            {header.pesantrenSubtitle ?? "ISLAMIC CENTRE AT-TAUHID BANGKA BELITUNG"}
          </h3>

          {/* Baris 3: Nama Unit (12 pt, Bold) */}
          <h1
            className="uppercase font-bold tracking-tight whitespace-nowrap"
            style={{
              fontSize: "12pt",
              fontWeight: "bold",
              lineHeight: 1.0,
              color: "#000000",
              margin: 0,
              whiteSpace: "nowrap",
            }}
          >
            {header.institutionName}
          </h1>

          {/* Baris 4: NPSN (10 pt, Regular) */}
          {header.npsn && (
            <p
              className="font-normal whitespace-nowrap"
              style={{
                fontSize: "10pt",
                fontWeight: "normal",
                lineHeight: 1.0,
                color: "#000000",
                margin: 0,
                whiteSpace: "nowrap",
              }}
            >
              NPSN: {header.npsn}
            </p>
          )}
        </div>

        {/* Logo Kanan: Lembaga Masing-Masing (SDITA / SMPITA / SMAITA / MTA) */}
        <div className="absolute right-0 top-0 size-16 md:size-[72px] flex items-center justify-center">
          <Image
            src={logos.rightLogo}
            alt={logos.rightLogoAlt}
            width={72}
            height={72}
            className="size-16 md:size-[72px] object-contain shrink-0"
            priority
          />
        </div>
      </div>

      {/* Baris 5: Alamat Lengkap (8.5 pt, Italic, 1 Baris Sejajar Penuh di Bawah Logo) */}
      <div className="w-full text-center mt-1">
        <p
          className="italic font-normal whitespace-nowrap"
          style={{
            fontSize: "8.5pt",
            fontStyle: "italic",
            fontWeight: "normal",
            lineHeight: 1.0,
            color: "#000000",
            margin: 0,
            textAlign: "center",
            whiteSpace: "nowrap",
            letterSpacing: "-0.15px",
          }}
        >
          {header.address} - {header.province}
        </p>
      </div>
    </div>
  )
}
