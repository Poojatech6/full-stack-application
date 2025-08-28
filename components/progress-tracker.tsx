"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { StatusIndicator } from "./status-indicator"

interface ProgressTrackerProps {
  totalRecords: number
  downloadedCount: number
  parsedCount: number
  errorCount: number
  currentOperation?: {
    type: "download" | "parse"
    recordName: string
    progress: number
  }
}

export function ProgressTracker({
  totalRecords,
  downloadedCount,
  parsedCount,
  errorCount,
  currentOperation,
}: ProgressTrackerProps) {
  const downloadProgress = totalRecords > 0 ? (downloadedCount / totalRecords) * 100 : 0
  const parseProgress = downloadedCount > 0 ? (parsedCount / downloadedCount) * 100 : 0
  const overallProgress = totalRecords > 0 ? ((downloadedCount + parsedCount) / (totalRecords * 2)) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Processing Progress</span>
          <span className="text-sm font-normal text-muted-foreground">{Math.round(overallProgress)}% Complete</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Progress</span>
            <span>{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* Download Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Downloads</span>
            <span>
              {downloadedCount}/{totalRecords} ({Math.round(downloadProgress)}%)
            </span>
          </div>
          <Progress value={downloadProgress} className="h-2" />
        </div>

        {/* Parse Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Parsing</span>
            <span>
              {parsedCount}/{downloadedCount} ({Math.round(parseProgress)}%)
            </span>
          </div>
          <Progress value={parseProgress} className="h-2" />
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Downloaded</span>
              <StatusIndicator status="success" label={downloadedCount.toString()} showIcon={false} size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Parsed</span>
              <StatusIndicator status="success" label={parsedCount.toString()} showIcon={false} size="sm" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Errors</span>
              <StatusIndicator status="error" label={errorCount.toString()} showIcon={false} size="sm" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Pending</span>
              <StatusIndicator
                status="pending"
                label={(totalRecords - downloadedCount - errorCount).toString()}
                showIcon={false}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* Current Operation */}
        {currentOperation && (
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                {currentOperation.type === "download" ? "Downloading" : "Parsing"}: {currentOperation.recordName}
              </span>
              <StatusIndicator status="processing" size="sm" />
            </div>
            <Progress value={currentOperation.progress} className="h-1" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
