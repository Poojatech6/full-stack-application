"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api-client"

export function HighValueInvoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [threshold, setThreshold] = useState(25000)
  const [error, setError] = useState<string | null>(null)

  const fetchHighValueInvoices = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await ApiClient.getHighValueInvoices(threshold)
      setInvoices(response.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch high-value invoices")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHighValueInvoices()
  }, [])

  const handleSearch = () => {
    fetchHighValueInvoices()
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>High Value Invoices</CardTitle>
        <CardDescription>Identify invoices above a specified threshold amount</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label htmlFor="threshold" className="text-sm font-medium">
              Threshold Amount (₹)
            </label>
            <Input
              id="threshold"
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              placeholder="Enter threshold amount"
              min="0"
            />
          </div>
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
            Search
          </Button>
        </div>

        {error && <div className="text-destructive text-sm bg-destructive/10 p-3 rounded-md">{error}</div>}

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading high-value invoices...</span>
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No high-value invoices found above ₹{threshold.toLocaleString()}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">
                Found {invoices.length} invoices above ₹{threshold.toLocaleString()}
              </p>
              <Badge variant="secondary">
                Total: {formatCurrency(invoices.reduce((sum: number, inv: any) => sum + (inv.amount || 0), 0))}
              </Badge>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No</TableHead>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Airline</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice: any) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-mono">{invoice.invoice_number}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{invoice.passenger_name}</p>
                          <p className="text-sm text-muted-foreground">{invoice.booking_reference}</p>
                        </div>
                      </TableCell>
                      <TableCell>{invoice.airline}</TableCell>
                      <TableCell>{invoice.invoice_date ? formatDate(invoice.invoice_date) : "N/A"}</TableCell>
                      <TableCell className="font-bold text-primary">{formatCurrency(invoice.amount)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Badge variant="default">Processed</Badge>
                          {invoice.flagged_for_review && <Badge variant="secondary">Review</Badge>}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
