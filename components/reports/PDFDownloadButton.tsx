'use client';

/**
 * PDFDownloadButton — MediPulse
 * Wraps @react-pdf/renderer's PDFDownloadLink.
 * This component is loaded with `next/dynamic({ ssr: false })` in the page
 * to prevent @react-pdf/renderer from executing during SSR.
 */

import React from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { PDFReportDocument } from '@/components/reports/PDFTemplate';
import type { ReportData } from '@/lib/utils/reportGenerator';

interface PDFDownloadButtonProps {
  data: ReportData;
  className?: string;
}

export function PDFDownloadButton({ data, className }: PDFDownloadButtonProps) {
  const filename = `health-report-${data.patient.id}-${data.dateFrom}.pdf`;

  return (
    <PDFDownloadLink
      document={<PDFReportDocument data={data} />}
      fileName={filename}
      className={className}
    >
      {({ loading, error }) => {
        if (error) {
          return (
            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-critical-bg text-critical border border-critical/20">
              Error — try again
            </span>
          );
        }
        return (
          <span
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              loading
                ? 'bg-sky-pale text-text-muted cursor-wait'
                : 'bg-navy-light text-on-brand hover:bg-blue-700 cursor-pointer shadow-sm'
            }`}
          >
            {loading ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Preparing PDF…
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                  />
                </svg>
                Download PDF
              </>
            )}
          </span>
        );
      }}
    </PDFDownloadLink>
  );
}
