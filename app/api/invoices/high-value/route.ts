import { type NextRequest, NextResponse } from "next/server"
import { InvoiceService } from "@/lib/invoice-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const threshold = Number.parseInt(searchParams.get("threshold") || "25000")

    if (isNaN(threshold) || threshold < 0) {
      return NextResponse.json({ success: false, error: "Invalid threshold value" }, { status: 400 })
    }

    const highValueInvoices = await InvoiceService.getHighValueInvoices(threshold)

    return NextResponse.json({
      success: true,
      data: highValueInvoices,
      threshold,
    })
  } catch (error) {
    console.error("Failed to fetch high-value invoices:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch high-value invoices" }, { status: 500 })
  }
}
