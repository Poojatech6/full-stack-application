import fs from "fs/promises"
import path from "path"
import { PDFGenerator, type InvoiceData } from "./pdf-generator"

export interface ProcessingResult {
  success: boolean
  filePath?: string
  error?: string
  invoiceData?: Partial<InvoiceData>
}

export class PDFProcessor {
  private static readonly PDF_STORAGE_DIR = "public/invoices"

  static async ensureStorageDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.PDF_STORAGE_DIR, { recursive: true })
    } catch (error) {
      console.error("Failed to create storage directory:", error)
    }
  }

  // Simulate downloading PDF from airline portal
  static async downloadInvoice(
    passengerName: string,
    bookingReference: string,
    flightNumber?: string,
  ): Promise<ProcessingResult> {
    try {
      await this.ensureStorageDirectory()

      // Simulate random success/failure (80% success rate)
      const shouldSucceed = Math.random() > 0.2

      if (!shouldSucceed) {
        // Simulate different types of failures
        const failures = ["not_found", "network_error", "server_error"]
        const failureType = failures[Math.floor(Math.random() * failures.length)]

        return {
          success: false,
          error: failureType === "not_found" ? "Invoice not found in airline portal" : "Network error occurred",
        }
      }

      // Generate mock invoice data
      const mockInvoiceData: InvoiceData = {
        invoiceNumber: `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        date: new Date().toISOString().split("T")[0],
        airline: this.getRandomAirline(),
        amount: Math.floor(Math.random() * 50000) + 5000, // Random amount between 5000-55000
        gstin: Math.random() > 0.3 ? this.generateGSTIN() : undefined,
        passengerName,
        bookingReference,
        flightNumber: flightNumber || `AI${Math.floor(Math.random() * 900) + 100}`,
      }

      // Generate PDF
      const pdfBuffer = PDFGenerator.generateInvoicePDF(mockInvoiceData)

      // Save PDF to storage
      const fileName = `${bookingReference}_${mockInvoiceData.invoiceNumber}.pdf`
      const filePath = path.join(this.PDF_STORAGE_DIR, fileName)

      await fs.writeFile(filePath, pdfBuffer)

      return {
        success: true,
        filePath: `/invoices/${fileName}`,
        invoiceData: mockInvoiceData,
      }
    } catch (error) {
      console.error("PDF download error:", error)
      return {
        success: false,
        error: "Failed to download invoice",
      }
    }
  }

  // Simulate parsing PDF to extract invoice data
  static async parseInvoice(filePath: string): Promise<ProcessingResult> {
    try {
      // In a real implementation, this would use a PDF parsing library like pdf-parse
      // For simulation, we'll extract data from the filename and add some randomness

      const fileName = path.basename(filePath)
      const [bookingRef, invoiceNum] = fileName.replace(".pdf", "").split("_")

      // Simulate parsing success/failure (90% success rate)
      const shouldSucceed = Math.random() > 0.1

      if (!shouldSucceed) {
        return {
          success: false,
          error: "Failed to parse PDF - corrupted or unreadable format",
        }
      }

      // Mock extracted data (in real scenario, this would come from PDF content)
      const extractedData = {
        invoiceNumber: invoiceNum,
        date: new Date().toISOString().split("T")[0],
        airline: this.getRandomAirline(),
        amount: Math.floor(Math.random() * 50000) + 5000,
        gstin: Math.random() > 0.3 ? this.generateGSTIN() : undefined,
      }

      return {
        success: true,
        invoiceData: extractedData,
      }
    } catch (error) {
      console.error("PDF parsing error:", error)
      return {
        success: false,
        error: "Failed to parse PDF",
      }
    }
  }

  private static getRandomAirline(): string {
    const airlines = ["Air India", "IndiGo", "SpiceJet", "Vistara", "GoAir", "AirAsia India"]
    return airlines[Math.floor(Math.random() * airlines.length)]
  }

  private static generateGSTIN(): string {
    // Generate a mock GSTIN format: 22AAAAA0000A1Z5
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let gstin = ""

    // State code (2 digits)
    gstin += Math.floor(Math.random() * 37) + 1
    if (gstin.length === 1) gstin = "0" + gstin

    // PAN-like structure (10 chars)
    for (let i = 0; i < 5; i++) {
      gstin += chars.charAt(Math.floor(Math.random() * 26)) // Letters only
    }
    for (let i = 0; i < 4; i++) {
      gstin += Math.floor(Math.random() * 10) // Numbers only
    }
    gstin += chars.charAt(Math.floor(Math.random() * 26)) // Letter

    // Entity code and check digit
    gstin += "1Z" + Math.floor(Math.random() * 10)

    return gstin
  }
}
