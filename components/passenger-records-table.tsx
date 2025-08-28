"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertCircle, Download, FileText, RefreshCw } from "lucide-react"
import { useInvoiceActions } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

interface PassengerRecordsTableProps {
  invoices: any[]
  loading: boolean
  error: string | null
  onRefresh: () => void
}

export function PassengerRecordsTable({ invoices, loading, error, onRefresh }: PassengerRecordsTableProps) {
  const { downloadInvoice, parseInvoice, loading: actionLoading } = useInvoiceActions()
  const { toast } = useToast()

  const handleDownload = async (invoiceId: number) => {
    try {
      const result = await downloadInvoice(invoiceId)
      toast({
        title: result.success ? "Success" : "Error",
        description: result.message,
        variant: result.success ? "default" : "destructive",
      })
      if (result.success) {
        onRefresh()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download invoice",
        variant: "destructive",
      })
    }
  }

  const handleParse = async (invoiceId: number) => {
    try {
      const result = await parseInvoice(invoiceId)
      toast({
        title: result.success ? "Success" : "Error",
        description: result.message,
        variant: result.success ? "default" : "destructive",
      })
      if (result.success) {
        onRefresh()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to parse invoice",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      success: "default",
      error: "destructive",
      not_found: "destructive",
    } as const

    return <Badge variant={variants[status as keyof typeof variants] || "secondary"}>{status.replace("_", " ")}</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading passenger records...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-8 text-destructive">
        <AlertCircle className="h-6 w-6 mr-2" />
        <span>{error}</span>
        <Button variant="outline" size="sm" onClick={onRefresh} className="ml-4 bg-transparent">
          Retry
        </Button>
      </div>
    )
  }

  if (!invoices || invoices.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No passenger records found</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">Showing {invoices.length} passenger records</p>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Passenger</TableHead>
              <TableHead>Booking Ref</TableHead>
              <TableHead>Flight</TableHead>
              <TableHead>Download Status</TableHead>
              <TableHead>Parse Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{invoice.passenger_name}</p>
                    <p className="text-sm text-muted-foreground">{invoice.passenger_email}</p>
                  </div>
                </TableCell>
                <TableCell className="font-mono">{invoice.booking_reference}</TableCell>
                <TableCell>{invoice.flight_number || "N/A"}</TableCell>
                <TableCell>{getStatusBadge(invoice.download_status)}</TableCell>
                <TableCell>{getStatusBadge(invoice.parse_status)}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(invoice.id)}
                      disabled={actionLoading[`download-${invoice.id}`] || invoice.download_status === "success"}
                    >
                      {actionLoading[`download-${invoice.id}`] ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      <span className="ml-1">Download</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleParse(invoice.id)}
                      disabled={
                        actionLoading[`parse-${invoice.id}`] ||
                        invoice.download_status !== "success" ||
                        invoice.parse_status === "success"
                      }
                    >
                      {actionLoading[`parse-${invoice.id}`] ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                      <span className="ml-1">Parse</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
