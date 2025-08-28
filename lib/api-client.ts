"use client"

// Client-side API utilities for the frontend
export class ApiClient {
  private static async request(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || "API request failed")
    }

    return data
  }

  static async getInvoices() {
    return this.request("/api/invoices")
  }

  static async getPassengers() {
    return this.request("/api/passengers")
  }

  static async getSummary() {
    return this.request("/api/summary")
  }

  static async getHighValueInvoices(threshold = 25000) {
    return this.request(`/api/invoices/high-value?threshold=${threshold}`)
  }

  static async downloadInvoice(invoiceId: number) {
    return this.request(`/api/invoices/${invoiceId}/download`, {
      method: "POST",
    })
  }

  static async parseInvoice(invoiceId: number) {
    return this.request(`/api/invoices/${invoiceId}/parse`, {
      method: "POST",
    })
  }

  static async toggleReviewFlag(invoiceId: number, flagged: boolean) {
    return this.request(`/api/invoices/${invoiceId}/review`, {
      method: "PATCH",
      body: JSON.stringify({ flagged }),
    })
  }
}

// React hooks for API calls
import { useState, useEffect } from "react"

export function useInvoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const response = await ApiClient.getInvoices()
      setInvoices(response.data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch invoices")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvoices()
  }, [])

  return { invoices, loading, error, refetch: fetchInvoices }
}

export function useSummary() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true)
        const response = await ApiClient.getSummary()
        setSummary(response.data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch summary")
      } finally {
        setLoading(false)
      }
    }

    fetchSummary()
  }, [])

  return { summary, loading, error }
}

export function useInvoiceActions() {
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  const downloadInvoice = async (invoiceId: number) => {
    const key = `download-${invoiceId}`
    try {
      setLoading((prev) => ({ ...prev, [key]: true }))
      const result = await ApiClient.downloadInvoice(invoiceId)
      return result
    } catch (error) {
      throw error
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }))
    }
  }

  const parseInvoice = async (invoiceId: number) => {
    const key = `parse-${invoiceId}`
    try {
      setLoading((prev) => ({ ...prev, [key]: true }))
      const result = await ApiClient.parseInvoice(invoiceId)
      return result
    } catch (error) {
      throw error
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }))
    }
  }

  const toggleReviewFlag = async (invoiceId: number, flagged: boolean) => {
    const key = `review-${invoiceId}`
    try {
      setLoading((prev) => ({ ...prev, [key]: true }))
      const result = await ApiClient.toggleReviewFlag(invoiceId, flagged)
      return result
    } catch (error) {
      throw error
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }))
    }
  }

  return {
    downloadInvoice,
    parseInvoice,
    toggleReviewFlag,
    loading,
  }
}
