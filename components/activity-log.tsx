"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Trash2, Download } from "lucide-react"
import { StatusIndicator } from "./status-indicator"

interface ActivityLogEntry {
  id: string
  timestamp: Date
  type: "download" | "parse" | "error" | "success"
  message: string
  recordName?: string
  details?: string
}

interface ActivityLogProps {
  maxEntries?: number
}

export function ActivityLog({ maxEntries = 100 }: ActivityLogProps) {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([])

  // Simulate adding log entries (in real app, this would come from API/WebSocket)
  const addLogEntry = (entry: Omit<ActivityLogEntry, "id" | "timestamp">) => {
    const newEntry: ActivityLogEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: new Date(),
    }

    setEntries((prev) => [newEntry, ...prev.slice(0, maxEntries - 1)])
  }

  const clearLog = () => {
    setEntries([])
  }

  const exportLog = () => {
    const logData = entries.map((entry) => ({
      timestamp: entry.timestamp.toISOString(),
      type: entry.type,
      message: entry.message,
      recordName: entry.recordName,
      details: entry.details,
    }))

    const blob = new Blob([JSON.stringify(logData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `activity-log-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const getEntryIcon = (type: string) => {
    switch (type) {
      case "download":
        return "success"
      case "parse":
        return "success"
      case "error":
        return "error"
      case "success":
        return "success"
      default:
        return "pending"
    }
  }

  // Add some sample entries for demonstration
  useEffect(() => {
    const sampleEntries = [
      {
        type: "success" as const,
        message: "Invoice downloaded successfully",
        recordName: "John Smith (ABC123)",
        details: "PDF saved to /invoices/ABC123_INV-123.pdf",
      },
      {
        type: "parse" as const,
        message: "Invoice parsed successfully",
        recordName: "Sarah Johnson (DEF456)",
        details: "Extracted: ₹15,000, Air India, GSTIN: 22AAAAA0000A1Z5",
      },
      {
        type: "error" as const,
        message: "Download failed - Invoice not found",
        recordName: "Michael Brown (GHI789)",
        details: "Airline portal returned 404 error",
      },
    ]

    sampleEntries.forEach((entry, index) => {
      setTimeout(() => addLogEntry(entry), index * 1000)
    })
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Activity Log</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={exportLog} disabled={entries.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={clearLog} disabled={entries.length === 0}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          {entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No activity logged yet</p>
              <p className="text-sm mt-1">Activity will appear here as operations are performed</p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                  <StatusIndicator status={getEntryIcon(entry.type)} size="sm" showIcon={true} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{entry.message}</p>
                      <span className="text-xs text-muted-foreground">{formatTime(entry.timestamp)}</span>
                    </div>
                    {entry.recordName && <p className="text-sm text-muted-foreground mt-1">{entry.recordName}</p>}
                    {entry.details && <p className="text-xs text-muted-foreground mt-1">{entry.details}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
