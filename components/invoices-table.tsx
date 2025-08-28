"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ExternalLink, Flag, RefreshCw } from "lucide-react"
import { useInvoiceActions } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"

interface InvoicesTableProps {
  invoices: any[]
  loading: boolean
  onRefresh: () => void
}

export function InvoicesTable({ invoices, loading, onRefresh }: InvoicesTableProps) {
  const { toggleReviewFlag, loading: actionLoading } = useInvoiceActions()
  const { toast } = useToast()
  const [localFlags, setLocalFlags] = useState<Record<number, boolean>>({})

  const handleFlagToggle = async (invoiceId: number, flagged: boolean) => {
    try {
      // Optimistic update
      setLocalFlags((prev) => ({ ...prev, [invoiceId]: flagged }))

      const result = await toggleReviewFlag(invoiceId, flagged)
      toast({
        title: "Success",
        description: result.message,
      })
      onRefresh()
    } catch (error) {
      // Revert optimistic update
      setLocalFlags((prev) => ({ ...prev, [invoiceId]: !flagged }))
      toast({
        title: "Error",
        description: "Failed to update review flag",
        variant: "destructive",
      })
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <RefreshCw className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading invoices...</span>
      </div>
    )
  }

  if (!invoices || invoices.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No processed invoices found</p>
        <p className="text-sm mt-2">Invoices will appear here after successful parsing</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">Showing {invoices.length} processed invoices</p>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice No</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Airline</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>GSTIN</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const isLocallyFlagged = localFlags[invoice.id] ?? invoice.flagged_for_review

              return (
                <TableRow key={invoice.id} className={isLocallyFlagged ? "bg-accent/10" : ""}>
                  <TableCell className="font-mono">{invoice.invoice_number}</TableCell>
                  <TableCell>{invoice.invoice_date ? formatDate(invoice.invoice_date) : "N/A"}</TableCell>
                  <TableCell>{invoice.airline}</TableCell>
                  <TableCell className="font-medium">
                    {invoice.amount ? formatCurrency(invoice.amount) : "N/A"}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{invoice.gstin || "N/A"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">Processed</Badge>
                      {isLocallyFlagged && (
                        <Badge variant="secondary">
                          <Flag className="h-3 w-3 mr-1" />
                          Review
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id={`flag-${invoice.id}`}
                          checked={isLocallyFlagged}
                          onCheckedChange={(checked) => handleFlagToggle(invoice.id, checked as boolean)}
                          disabled={actionLoading[`review-${invoice.id}`]}
                        />
                        <label
                          htmlFor={`flag-${invoice.id}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Flag
                        </label>
                      </div>
                      {invoice.pdf_path && (
                        <Button size="sm" variant="ghost" onClick={() => window.open(invoice.pdf_path, "_blank")}>
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
