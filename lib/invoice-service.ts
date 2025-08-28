import { Database } from "./database"
import { PDFProcessor } from "./pdf-processor"

export class InvoiceService {
  static async downloadInvoiceForPassenger(passengerId: number): Promise<{
    success: boolean
    message: string
    invoiceId?: number
  }> {
    try {
      // Get passenger data
      const passengers = await Database.getPassengers()
      const passenger = passengers.find((p) => p.id === passengerId)

      if (!passenger) {
        return { success: false, message: "Passenger not found" }
      }

      // Get invoice record
      const invoices = await Database.getInvoices()
      const invoice = invoices.find((i) => i.passenger_id === passengerId)

      if (!invoice) {
        return { success: false, message: "Invoice record not found" }
      }

      // Update status to processing
      await Database.updateInvoiceStatus(invoice.id, "pending", undefined)

      // Attempt to download PDF
      const downloadResult = await PDFProcessor.downloadInvoice(
        passenger.name,
        passenger.booking_reference,
        passenger.flight_number,
      )

      if (!downloadResult.success) {
        const status = downloadResult.error?.includes("not found") ? "not_found" : "error"
        await Database.updateInvoiceStatus(invoice.id, status, undefined)

        return {
          success: false,
          message: downloadResult.error || "Download failed",
          invoiceId: invoice.id,
        }
      }

      // Update invoice with downloaded data
      if (downloadResult.invoiceData && downloadResult.filePath) {
        await Database.updateInvoiceData(invoice.id, {
          invoice_number: downloadResult.invoiceData.invoiceNumber,
          invoice_date: downloadResult.invoiceData.date,
          airline: downloadResult.invoiceData.airline,
          amount: downloadResult.invoiceData.amount,
          gstin: downloadResult.invoiceData.gstin,
          pdf_path: downloadResult.filePath,
        })
      }

      await Database.updateInvoiceStatus(invoice.id, "success", undefined)

      return {
        success: true,
        message: "Invoice downloaded successfully",
        invoiceId: invoice.id,
      }
    } catch (error) {
      console.error("Download service error:", error)
      return { success: false, message: "Internal server error" }
    }
  }

  static async parseInvoiceForRecord(invoiceId: number): Promise<{
    success: boolean
    message: string
  }> {
    try {
      const invoice = await Database.getInvoiceById(invoiceId)

      if (!invoice) {
        return { success: false, message: "Invoice not found" }
      }

      if (!invoice.pdf_path) {
        return { success: false, message: "No PDF file available to parse" }
      }

      if (invoice.download_status !== "success") {
        return { success: false, message: "Invoice must be downloaded first" }
      }

      // Update status to processing
      await Database.updateInvoiceStatus(invoiceId, undefined, "pending")

      // Parse the PDF
      const parseResult = await PDFProcessor.parseInvoice(invoice.pdf_path)

      if (!parseResult.success) {
        await Database.updateInvoiceStatus(invoiceId, undefined, "error")
        return {
          success: false,
          message: parseResult.error || "Parsing failed",
        }
      }

      // Update invoice with parsed data
      if (parseResult.invoiceData) {
        await Database.updateInvoiceData(invoiceId, {
          invoice_number: parseResult.invoiceData.invoiceNumber,
          invoice_date: parseResult.invoiceData.date,
          airline: parseResult.invoiceData.airline,
          amount: parseResult.invoiceData.amount,
          gstin: parseResult.invoiceData.gstin,
        })
      }

      await Database.updateInvoiceStatus(invoiceId, undefined, "success")

      return {
        success: true,
        message: "Invoice parsed successfully",
      }
    } catch (error) {
      console.error("Parse service error:", error)
      return { success: false, message: "Internal server error" }
    }
  }

  static async getHighValueInvoices(threshold = 25000) {
    const invoices = await Database.getInvoices()
    return invoices.filter(
      (invoice) => invoice.amount && invoice.amount > threshold && invoice.parse_status === "success",
    )
  }
}
