import { NextResponse } from "next/server"
import { Database } from "@/lib/database"

export async function GET() {
  try {
    const [summary, airlineSummary] = await Promise.all([Database.getInvoiceSummary(), Database.getAirlineSummary()])

    return NextResponse.json({
      success: true,
      data: {
        overview: summary,
        airlines: airlineSummary,
      },
    })
  } catch (error) {
    console.error("Failed to fetch summary:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch summary" }, { status: 500 })
  }
}
