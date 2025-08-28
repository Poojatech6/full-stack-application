import { jsPDF } from "jspdf"

export interface InvoiceData {
  invoiceNumber: string
  date: string
  airline: string
  amount: number
  gstin?: string
  passengerName: string
  bookingReference: string
  flightNumber: string
}

export class PDFGenerator {
  static generateInvoicePDF(data: InvoiceData): Buffer {
    const doc = new jsPDF()

    // Header
    doc.setFontSize(20)
    doc.setFont("helvetica", "bold")
    doc.text(data.airline, 20, 30)

    doc.setFontSize(16)
    doc.text("INVOICE", 20, 50)

    // Invoice details
    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")

    const details = [
      `Invoice Number: ${data.invoiceNumber}`,
      `Date: ${data.date}`,
      `Passenger: ${data.passengerName}`,
      `Booking Reference: ${data.bookingReference}`,
      `Flight Number: ${data.flightNumber}`,
      ``,
      `Amount: ₹${data.amount.toFixed(2)}`,
      data.gstin ? `GSTIN: ${data.gstin}` : "",
    ].filter(Boolean)

    let yPosition = 70
    details.forEach((detail) => {
      doc.text(detail, 20, yPosition)
      yPosition += 10
    })

    // Footer
    doc.setFontSize(10)
    doc.text("Thank you for flying with us!", 20, 250)

    return Buffer.from(doc.output("arraybuffer"))
  }
}
