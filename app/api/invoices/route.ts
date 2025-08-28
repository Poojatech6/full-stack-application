import { NextResponse } from "next/server"
import { Database } from "@/lib/database"

export async function GET() {
  try {
    const invoices = await Database.getInvoices()
    return NextResponse.json({ success: true, data: invoices })
  } catch (error) {
    console.error("Failed to fetch invoices:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch invoices" }, { status: 500 })
  }
}
