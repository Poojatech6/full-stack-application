import { Pool } from "pg"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
})

export interface Passenger {
  id: number
  name: string
  email: string
  phone?: string
  booking_reference: string
  flight_number?: string
  travel_date?: string
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: number
  passenger_id: number
  invoice_number?: string
  invoice_date?: string
  airline?: string
  amount?: number
  gstin?: string
  pdf_path?: string
  download_status: "pending" | "success" | "not_found" | "error"
  parse_status: "pending" | "success" | "error"
  flagged_for_review: boolean
  created_at: string
  updated_at: string
  // Joined passenger data
  passenger_name?: string
  passenger_email?: string
  booking_reference?: string
}

export class Database {
  static async query(text: string, params?: any[]) {
    const client = await pool.connect()
    try {
      const result = await client.query(text, params)
      return result
    } finally {
      client.release()
    }
  }

  static async getPassengers(): Promise<Passenger[]> {
    const result = await this.query("SELECT * FROM passengers ORDER BY created_at DESC")
    return result.rows
  }

  static async getInvoices(): Promise<Invoice[]> {
    const result = await this.query(`
      SELECT 
        i.*,
        p.name as passenger_name,
        p.email as passenger_email,
        p.booking_reference
      FROM invoices i
      JOIN passengers p ON i.passenger_id = p.id
      ORDER BY i.created_at DESC
    `)
    return result.rows
  }

  static async getInvoiceById(id: number): Promise<Invoice | null> {
    const result = await this.query(
      `
      SELECT 
        i.*,
        p.name as passenger_name,
        p.email as passenger_email,
        p.booking_reference
      FROM invoices i
      JOIN passengers p ON i.passenger_id = p.id
      WHERE i.id = $1
    `,
      [id],
    )
    return result.rows[0] || null
  }

  static async updateInvoiceStatus(id: number, downloadStatus?: string, parseStatus?: string): Promise<void> {
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    if (downloadStatus) {
      updates.push(`download_status = $${paramCount++}`)
      values.push(downloadStatus)
    }

    if (parseStatus) {
      updates.push(`parse_status = $${paramCount++}`)
      values.push(parseStatus)
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`)
    values.push(id)

    await this.query(
      `
      UPDATE invoices 
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
    `,
      values,
    )
  }

  static async updateInvoiceData(
    id: number,
    data: {
      invoice_number?: string
      invoice_date?: string
      airline?: string
      amount?: number
      gstin?: string
      pdf_path?: string
    },
  ): Promise<void> {
    const updates: string[] = []
    const values: any[] = []
    let paramCount = 1

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = $${paramCount++}`)
        values.push(value)
      }
    })

    updates.push(`updated_at = CURRENT_TIMESTAMP`)
    values.push(id)

    await this.query(
      `
      UPDATE invoices 
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
    `,
      values,
    )
  }

  static async toggleReviewFlag(id: number, flagged: boolean): Promise<void> {
    await this.query(
      `
      UPDATE invoices 
      SET flagged_for_review = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `,
      [flagged, id],
    )
  }

  static async getInvoiceSummary() {
    const result = await this.query(`
      SELECT 
        COUNT(*) as total_invoices,
        COUNT(CASE WHEN download_status = 'success' THEN 1 END) as downloaded,
        COUNT(CASE WHEN parse_status = 'success' THEN 1 END) as parsed,
        COUNT(CASE WHEN download_status = 'error' OR parse_status = 'error' THEN 1 END) as errors,
        COUNT(CASE WHEN flagged_for_review = true THEN 1 END) as flagged,
        COALESCE(SUM(CASE WHEN amount IS NOT NULL THEN amount ELSE 0 END), 0) as total_amount
      FROM invoices
    `)
    return result.rows[0]
  }

  static async getAirlineSummary() {
    const result = await this.query(`
      SELECT 
        airline,
        COUNT(*) as invoice_count,
        COALESCE(SUM(amount), 0) as total_amount
      FROM invoices 
      WHERE airline IS NOT NULL
      GROUP BY airline
      ORDER BY total_amount DESC
    `)
    return result.rows
  }
}
