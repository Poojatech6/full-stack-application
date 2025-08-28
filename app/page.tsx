"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PassengerRecordsTable } from "@/components/passenger-records-table"
import { InvoicesTable } from "@/components/invoices-table"
import { SummaryCards } from "@/components/summary-cards"
import { HighValueInvoices } from "@/components/high-value-invoices"
import { ProgressTracker } from "@/components/progress-tracker"
import { ActivityLog } from "@/components/activity-log"
import { useInvoices, useSummary } from "@/lib/api-client"

export default function Dashboard() {
  const { invoices, loading: invoicesLoading, error: invoicesError, refetch } = useInvoices()
  const { summary, loading: summaryLoading } = useSummary()
  const [activeTab, setActiveTab] = useState("overview")

  // Calculate progress metrics
  const totalRecords = invoices?.length || 0
  const downloadedCount = invoices?.filter((inv: any) => inv.download_status === "success").length || 0
  const parsedCount = invoices?.filter((inv: any) => inv.parse_status === "success").length || 0
  const errorCount =
    invoices?.filter((inv: any) => inv.download_status === "error" || inv.parse_status === "error").length || 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Invoice Management System</h1>
              <p className="text-muted-foreground mt-1">Airline Invoice Processing Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">Total Records: {totalRecords}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="passengers">Passenger Records</TabsTrigger>
            <TabsTrigger value="invoices">Processed Invoices</TabsTrigger>
            <TabsTrigger value="high-value">High Value</TabsTrigger>
            <TabsTrigger value="tracking">Status Tracking</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <SummaryCards summary={summary} loading={summaryLoading} />

            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest invoice processing updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {invoices?.slice(0, 5).map((invoice: any) => (
                      <div key={invoice.id} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium">{invoice.passenger_name}</p>
                          <p className="text-sm text-muted-foreground">{invoice.booking_reference}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex gap-2">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                invoice.download_status === "success"
                                  ? "bg-accent/20 text-accent-foreground"
                                  : invoice.download_status === "error"
                                    ? "bg-destructive/20 text-destructive-foreground"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {invoice.download_status}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                invoice.parse_status === "success"
                                  ? "bg-accent/20 text-accent-foreground"
                                  : invoice.parse_status === "error"
                                    ? "bg-destructive/20 text-destructive-foreground"
                                    : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {invoice.parse_status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Processing Statistics</CardTitle>
                  <CardDescription>Current processing status breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  {summary && (
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span>Downloaded</span>
                        <span className="font-medium">{summary.overview?.downloaded || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Parsed</span>
                        <span className="font-medium">{summary.overview?.parsed || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Errors</span>
                        <span className="font-medium text-destructive">{summary.overview?.errors || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Flagged</span>
                        <span className="font-medium text-accent">{summary.overview?.flagged || 0}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="passengers">
            <Card>
              <CardHeader>
                <CardTitle>Passenger Records</CardTitle>
                <CardDescription>Manage invoice downloads and parsing for each passenger record</CardDescription>
              </CardHeader>
              <CardContent>
                <PassengerRecordsTable
                  invoices={invoices}
                  loading={invoicesLoading}
                  error={invoicesError}
                  onRefresh={refetch}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices">
            <Card>
              <CardHeader>
                <CardTitle>Processed Invoices</CardTitle>
                <CardDescription>View and manage successfully processed invoices</CardDescription>
              </CardHeader>
              <CardContent>
                <InvoicesTable
                  invoices={invoices?.filter((inv: any) => inv.parse_status === "success") || []}
                  loading={invoicesLoading}
                  onRefresh={refetch}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="high-value">
            <HighValueInvoices />
          </TabsContent>

          <TabsContent value="tracking" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <ProgressTracker
                totalRecords={totalRecords}
                downloadedCount={downloadedCount}
                parsedCount={parsedCount}
                errorCount={errorCount}
              />
              <ActivityLog />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
