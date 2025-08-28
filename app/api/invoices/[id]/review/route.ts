import { type NextRequest, NextResponse } from "next/server"
import { Database } from "@/lib/database"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const invoiceId = Number.parseInt(params.id)

    if (isNaN(invoiceId)) {
      return NextResponse.json({ success: false, error: "Invalid invoice ID" }, { status: 400 })
    }

    const body = await request.json()
    const { flagged } = body

    if (typeof flagged !== "boolean") {
      return NextResponse.json({ success: false, error: "Invalid flagged value" }, { status: 400 })
    }

    await Database.toggleReviewFlag(invoiceId, flagged)

    return NextResponse.json({
      success: true,
      message: `Invoice ${flagged ? "flagged for" : "removed from"} review`,
    })
  } catch (error) {
    console.error("Review flag API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
