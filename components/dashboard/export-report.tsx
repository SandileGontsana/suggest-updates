'use client'

import { useState } from 'react'
import { Download, FileText, FileSpreadsheet, Loader2 } from 'lucide-react'

interface ExportReportProps {
  dashboardData: {
    sentiment: number
    platforms: Array<{
      name: string
      positive: number
      neutral: number
      negative: number
      posts: number
    }>
    headlines: string[]
    region: string
  }
}

export function ExportReport({ dashboardData }: ExportReportProps) {
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null)

  const handleExportCSV = async () => {
    setExporting('csv')
    try {
      // Generate CSV content
      const headers = ['Platform', 'Positive %', 'Neutral %', 'Negative %', 'Total Posts']
      const rows = dashboardData.platforms.map((p) => 
        [p.name, p.positive, p.neutral, p.negative, p.posts].join(',')
      )
      
      const csvContent = [
        `Zensar Pulse Report - ${dashboardData.region}`,
        `Generated: ${new Date().toISOString()}`,
        `Overall Sentiment Score: ${dashboardData.sentiment}%`,
        '',
        headers.join(','),
        ...rows,
        '',
        'Recent Headlines:',
        ...dashboardData.headlines.map((h, i) => `${i + 1}. ${h.replace(/,/g, ';')}`)
      ].join('\n')

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `zensar-pulse-report-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting CSV:', error)
    } finally {
      setExporting(null)
    }
  }

  const handleExportPDF = async () => {
    setExporting('pdf')
    try {
      // Dynamically import jspdf
      const { jsPDF } = await import('jspdf')
      const autoTable = (await import('jspdf-autotable')).default
      
      const doc = new jsPDF()
      
      // Title
      doc.setFontSize(20)
      doc.setTextColor(27, 63, 160)
      doc.text('Zensar Pulse Report', 20, 20)
      
      // Metadata
      doc.setFontSize(10)
      doc.setTextColor(100)
      doc.text(`Region: ${dashboardData.region}`, 20, 30)
      doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 36)
      
      // Overall Sentiment
      doc.setFontSize(14)
      doc.setTextColor(0)
      doc.text(`Overall Sentiment Score: ${dashboardData.sentiment}%`, 20, 50)
      
      // Platform table
      const tableData = dashboardData.platforms.map((p) => [
        p.name,
        `${p.positive}%`,
        `${p.neutral}%`,
        `${p.negative}%`,
        p.posts.toString()
      ])
      
      autoTable(doc, {
        head: [['Platform', 'Positive', 'Neutral', 'Negative', 'Posts']],
        body: tableData,
        startY: 60,
        theme: 'striped',
        headStyles: { fillColor: [27, 63, 160] },
      })
      
      // Headlines
      const finalY = (doc as typeof doc & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 120
      doc.setFontSize(12)
      doc.text('Recent Headlines:', 20, finalY + 15)
      
      doc.setFontSize(9)
      dashboardData.headlines.slice(0, 5).forEach((headline, index) => {
        const yPos = finalY + 25 + (index * 8)
        if (yPos < 280) {
          doc.text(`${index + 1}. ${headline.slice(0, 80)}${headline.length > 80 ? '...' : ''}`, 20, yPos)
        }
      })
      
      // Save
      doc.save(`zensar-pulse-report-${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Error exporting PDF:', error)
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Export Report</h2>
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground mb-4">
        Download sentiment data and insights as CSV or PDF for sharing and offline analysis.
      </p>
      
      <div className="flex gap-3">
        <button
          onClick={handleExportCSV}
          disabled={exporting !== null}
          className="flex items-center gap-2 px-4 py-2 bg-secondary border border-border rounded-lg text-sm font-medium text-foreground hover:bg-card transition-all disabled:opacity-50"
        >
          {exporting === 'csv' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <FileSpreadsheet size={16} />
          )}
          Export CSV
        </button>
        
        <button
          onClick={handleExportPDF}
          disabled={exporting !== null}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          {exporting === 'pdf' ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <FileText size={16} />
          )}
          Export PDF
        </button>
      </div>
    </div>
  )
}
