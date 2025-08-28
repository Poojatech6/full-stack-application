"use client"

import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, AlertCircle, XCircle, RefreshCw } from "lucide-react"

interface StatusIndicatorProps {
  status: "pending" | "success" | "error" | "not_found" | "processing"
  label?: string
  showIcon?: boolean
  size?: "sm" | "md" | "lg"
}

export function StatusIndicator({ status, label, showIcon = true, size = "md" }: StatusIndicatorProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return {
          variant: "secondary" as const,
          icon: Clock,
          color: "text-muted-foreground",
          label: label || "Pending",
        }
      case "processing":
        return {
          variant: "secondary" as const,
          icon: RefreshCw,
          color: "text-primary",
          label: label || "Processing",
          animate: true,
        }
      case "success":
        return {
          variant: "default" as const,
          icon: CheckCircle,
          color: "text-accent",
          label: label || "Success",
        }
      case "error":
        return {
          variant: "destructive" as const,
          icon: XCircle,
          color: "text-destructive",
          label: label || "Error",
        }
      case "not_found":
        return {
          variant: "destructive" as const,
          icon: AlertCircle,
          color: "text-destructive",
          label: label || "Not Found",
        }
      default:
        return {
          variant: "secondary" as const,
          icon: Clock,
          color: "text-muted-foreground",
          label: label || status,
        }
    }
  }

  const config = getStatusConfig(status)
  const Icon = config.icon

  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-2.5 py-1.5",
    lg: "text-base px-3 py-2",
  }

  const iconSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }

  return (
    <Badge variant={config.variant} className={sizeClasses[size]}>
      {showIcon && <Icon className={`${iconSizes[size]} mr-1 ${config.animate ? "animate-spin" : ""}`} />}
      {config.label}
    </Badge>
  )
}
