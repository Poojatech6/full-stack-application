import { type NextRequest, NextResponse } from "next/server"
import { InvoiceService } from "@/lib/invoice-service"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const invoiceId = Number.parseInt(params.id)

    if (isNaN(invoiceId)) {
      return NextResponse.json({ success: false, error: "Invalid invoice ID" }, { status: 400 })
    }

    const result = await InvoiceService.downloadInvoiceForPassenger(invoiceId)

    return NextResponse.json(result, {
      status: result.success ? 200 : 400,
    })
  } catch (error) {
    console.error("Download API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
