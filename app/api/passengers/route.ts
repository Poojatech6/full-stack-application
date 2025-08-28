import { NextResponse } from "next/server"
import { Database } from "@/lib/database"

export async function GET() {
  try {
    const passengers = await Database.getPassengers()
    return NextResponse.json({ success: true, data: passengers })
  } catch (error) {
    console.error("Failed to fetch passengers:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch passengers" }, { status: 500 })
  }
}
