/**
 * PDFTemplate — D3 Healthcare
 * React-PDF Document template for patient health monitoring reports.
 * Uses @react-pdf/renderer SVG primitives for sparkline charts.
 *
 * IMPORTANT: This file must only be imported inside a component loaded with
 * `next/dynamic({ ssr: false })` because @react-pdf/renderer accesses browser
 * APIs at module load time.
 */

import React from 'react';
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Svg,
  Polyline,
  Rect,
  Line,
  Circle,
} from '@react-pdf/renderer';
import type { ReportData } from '@/lib/utils/reportGenerator';
import { formatReportPeriod } from '@/lib/utils/reportGenerator';

// ── Design tokens (PDF-safe hex values) ──────────────────────────────────────

const C = {
  navy: '#2A4A6B',
  navyLight: '#3D6391',
  sky: '#B9D4EE',
  skyPale: '#EEF6FC',
  skyDark: '#8FBCE6',
  text: '#1E3A8A',
  muted: '#8FAFC8',
  critical: '#EF4444',
  criticalBg: '#FEF2F2',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  normal: '#3FB950',
  normalBg: '#F0FDF4',
  white: '#FFFFFF',
  border: '#D1E4F5',
  gridLine: '#E8F2FB',
} as const;

// ── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  page: {
    paddingTop: 44,
    paddingBottom: 50,
    paddingHorizontal: 40,
    fontFamily: 'Helvetica',
    backgroundColor: C.white,
    fontSize: 10,
    color: C.text,
  },

  // ─ Header ─
  header: {
    marginBottom: 18,
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: C.navy,
    borderBottomStyle: 'solid',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerLeft: { flex: 1 },
  reportTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 18,
    color: C.navy,
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  reportSubtitle: { fontSize: 9, color: C.muted, marginBottom: 1 },
  headerRight: { alignItems: 'flex-end' },
  brandName: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    color: C.navy,
    marginBottom: 2,
  },
  brandTagline: { fontSize: 8, color: C.muted },

  // ─ Patient info bar ─
  patientBar: {
    backgroundColor: C.skyPale,
    borderRadius: 6,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderStyle: 'solid',
    flexDirection: 'row',
    gap: 24,
  },
  patientField: { flex: 1 },
  patientLabel: { fontSize: 8, color: C.muted, marginBottom: 2 },
  patientValue: { fontFamily: 'Helvetica-Bold', fontSize: 10, color: C.navy },

  // ─ Section ─
  section: { marginBottom: 16 },
  sectionTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    color: C.navy,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    borderBottomStyle: 'solid',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  // ─ Vitals cards row ─
  vitalsRow: { flexDirection: 'row', gap: 10 },
  vitalCard: {
    flex: 1,
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderStyle: 'solid',
  },
  vitalCardHR: {
    backgroundColor: '#FEF9EC',
    borderColor: '#F59E0B',
  },
  vitalCardSpo2: {
    backgroundColor: '#F0F9FF',
    borderColor: '#38BDF8',
  },
  vitalCardTemp: {
    backgroundColor: '#FFF7F0',
    borderColor: '#FB923C',
  },
  vitalCardLabel: {
    fontSize: 8,
    color: C.muted,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  vitalAvgRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2, marginBottom: 4 },
  vitalAvgValue: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 22,
    color: C.navy,
  },
  vitalUnit: { fontSize: 9, color: C.muted },
  vitalStatsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderTopStyle: 'solid',
  },
  vitalStat: { flex: 1 },
  vitalStatLabel: { fontSize: 7, color: C.muted, marginBottom: 1 },
  vitalStatValue: { fontFamily: 'Helvetica-Bold', fontSize: 9, color: C.navyLight },

  // ─ Charts ─
  chartsRow: { flexDirection: 'row', gap: 10 },
  chartBox: {
    flex: 1,
    borderRadius: 6,
    padding: 8,
    backgroundColor: C.skyPale,
    borderWidth: 1,
    borderColor: C.border,
    borderStyle: 'solid',
  },
  chartTitle: { fontSize: 8, color: C.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },

  // ─ Alerts ─
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: C.gridLine,
    borderBottomStyle: 'solid',
  },
  alertBadgeCritical: {
    backgroundColor: C.criticalBg,
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: C.critical,
    borderStyle: 'solid',
  },
  alertBadgeWarning: {
    backgroundColor: C.warningBg,
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: C.warning,
    borderStyle: 'solid',
  },
  alertBadgeInfo: {
    backgroundColor: C.skyPale,
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: C.sky,
    borderStyle: 'solid',
  },
  alertBadgeTextCritical: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: C.critical },
  alertBadgeTextWarning:  { fontSize: 7, fontFamily: 'Helvetica-Bold', color: '#B45309' },
  alertBadgeTextInfo:     { fontSize: 7, fontFamily: 'Helvetica-Bold', color: C.navyLight },
  alertContent: { flex: 1 },
  alertMessage: { fontSize: 9, color: C.text, marginBottom: 1 },
  alertTime: { fontSize: 8, color: C.muted },
  alertAck: { fontSize: 8, color: C.normal },
  noAlerts: { fontSize: 9, color: C.muted, fontStyle: 'italic' },

  // ─ Summary row ─
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: C.skyPale,
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: C.border,
    borderStyle: 'solid',
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontFamily: 'Helvetica-Bold', fontSize: 14, color: C.navy, marginBottom: 2 },
  summaryLabel: { fontSize: 8, color: C.muted },

  // ─ Footer ─
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: C.border,
    borderTopStyle: 'solid',
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: { fontSize: 8, color: C.muted },
  footerBrand: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: C.navyLight },
});

// ── Sparkline SVG component ───────────────────────────────────────────────────

interface SparklineProps {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}

function PdfSparkline({ data, color, width = 155, height = 48 }: SparklineProps) {
  if (data.length < 2) return null;

  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (width - pad * 2);
      const y = pad + ((max - v) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  // Tick marks at min/max
  const minIdx = data.indexOf(min);
  const maxIdx = data.indexOf(max);
  const minX = pad + (minIdx / (data.length - 1)) * (width - pad * 2);
  const maxX = pad + (maxIdx / (data.length - 1)) * (width - pad * 2);

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Background grid lines */}
      <Line
        x1={pad} y1={height / 2}
        x2={width - pad} y2={height / 2}
        stroke={C.gridLine} strokeWidth={0.5}
      />
      {/* Main sparkline */}
      <Polyline
        points={points}
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Min/max dots */}
      <Circle cx={minX} cy={height - pad} r={2} fill={C.critical} />
      <Circle cx={maxX} cy={pad} r={2} fill={C.normal} />
    </Svg>
  );
}

// ── Helper components ─────────────────────────────────────────────────────────

function AlertBadge({ severity }: { severity: 'critical' | 'warning' | 'info' }) {
  const badgeStyle =
    severity === 'critical'
      ? s.alertBadgeCritical
      : severity === 'warning'
        ? s.alertBadgeWarning
        : s.alertBadgeInfo;
  const textStyle =
    severity === 'critical'
      ? s.alertBadgeTextCritical
      : severity === 'warning'
        ? s.alertBadgeTextWarning
        : s.alertBadgeTextInfo;
  return (
    <View style={badgeStyle}>
      <Text style={textStyle}>{severity.toUpperCase()}</Text>
    </View>
  );
}

// ── Main document ─────────────────────────────────────────────────────────────

export function PDFReportDocument({ data }: { data: ReportData }) {
  const { patient, vitals, sparklines, alerts, options, totalReadings } = data;
  const period = formatReportPeriod(data.dateFrom, data.dateTo);

  return (
    <Document
      title={`Health Report — ${patient.name}`}
      author="D3 Healthcare System"
      subject="Patient Health Monitoring Report"
    >
      <Page size="A4" style={s.page}>
        {/* ── Header ── */}
        <View style={s.header}>
          <View style={s.headerLeft}>
            <Text style={s.reportTitle}>HEALTH MONITORING REPORT</Text>
            <Text style={s.reportSubtitle}>Period: {period}</Text>
            <Text style={s.reportSubtitle}>Total readings: {totalReadings}</Text>
          </View>
          <View style={s.headerRight}>
            <Text style={s.brandName}>D3 Healthcare</Text>
            <Text style={s.brandTagline}>Real-Time Patient Monitoring</Text>
          </View>
        </View>

        {/* ── Patient info bar ── */}
        <View style={s.patientBar}>
          <View style={s.patientField}>
            <Text style={s.patientLabel}>Patient</Text>
            <Text style={s.patientValue}>{patient.name}</Text>
          </View>
          <View style={s.patientField}>
            <Text style={s.patientLabel}>Patient ID</Text>
            <Text style={s.patientValue}>{patient.id}</Text>
          </View>
          <View style={s.patientField}>
            <Text style={s.patientLabel}>Condition</Text>
            <Text style={s.patientValue}>{patient.condition}</Text>
          </View>
          <View style={s.patientField}>
            <Text style={s.patientLabel}>Attending Physician</Text>
            <Text style={s.patientValue}>{patient.assignedDoctorName ?? 'N/A'}</Text>
          </View>
          <View style={s.patientField}>
            <Text style={s.patientLabel}>Room</Text>
            <Text style={s.patientValue}>{patient.roomNumber ?? 'N/A'}</Text>
          </View>
        </View>

        {/* ── Summary numbers ── */}
        <View style={[s.section]}>
          <Text style={s.sectionTitle}>Overview</Text>
          <View style={s.summaryRow}>
            <View style={s.summaryItem}>
              <Text style={s.summaryValue}>{totalReadings}</Text>
              <Text style={s.summaryLabel}>Total Readings</Text>
            </View>
            <View style={s.summaryItem}>
              <Text style={[s.summaryValue, { color: C.critical }]}>
                {alerts.filter((a) => a.severity === 'critical').length}
              </Text>
              <Text style={s.summaryLabel}>Critical Alerts</Text>
            </View>
            <View style={s.summaryItem}>
              <Text style={[s.summaryValue, { color: '#B45309' }]}>
                {alerts.filter((a) => a.severity === 'warning').length}
              </Text>
              <Text style={s.summaryLabel}>Warnings</Text>
            </View>
            <View style={s.summaryItem}>
              <Text style={s.summaryValue}>{period.split('–')[0].trim()}</Text>
              <Text style={s.summaryLabel}>From</Text>
            </View>
            <View style={s.summaryItem}>
              <Text style={s.summaryValue}>{period.split('–')[1]?.trim()}</Text>
              <Text style={s.summaryLabel}>To</Text>
            </View>
          </View>
        </View>

        {/* ── Vitals summary ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Vitals Summary</Text>
          <View style={s.vitalsRow}>
            {options.includeHR && (
              <View style={[s.vitalCard, s.vitalCardHR]}>
                <Text style={s.vitalCardLabel}>Heart Rate</Text>
                <View style={s.vitalAvgRow}>
                  <Text style={s.vitalAvgValue}>{vitals.hr.avg}</Text>
                  <Text style={s.vitalUnit}> bpm avg</Text>
                </View>
                <View style={s.vitalStatsRow}>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Min</Text>
                    <Text style={s.vitalStatValue}>{vitals.hr.min} bpm</Text>
                  </View>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Max</Text>
                    <Text style={s.vitalStatValue}>{vitals.hr.max} bpm</Text>
                  </View>
                </View>
              </View>
            )}
            {options.includeSpo2 && (
              <View style={[s.vitalCard, s.vitalCardSpo2]}>
                <Text style={s.vitalCardLabel}>Oxygen Saturation</Text>
                <View style={s.vitalAvgRow}>
                  <Text style={s.vitalAvgValue}>{vitals.spo2.avg}</Text>
                  <Text style={s.vitalUnit}> % avg</Text>
                </View>
                <View style={s.vitalStatsRow}>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Min</Text>
                    <Text style={s.vitalStatValue}>{vitals.spo2.min}%</Text>
                  </View>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Max</Text>
                    <Text style={s.vitalStatValue}>{vitals.spo2.max}%</Text>
                  </View>
                </View>
              </View>
            )}
            {options.includeTemp && (
              <View style={[s.vitalCard, s.vitalCardTemp]}>
                <Text style={s.vitalCardLabel}>Temperature</Text>
                <View style={s.vitalAvgRow}>
                  <Text style={s.vitalAvgValue}>{vitals.temp.avg}</Text>
                  <Text style={s.vitalUnit}> °C avg</Text>
                </View>
                <View style={s.vitalStatsRow}>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Min</Text>
                    <Text style={s.vitalStatValue}>{vitals.temp.min}°C</Text>
                  </View>
                  <View style={s.vitalStat}>
                    <Text style={s.vitalStatLabel}>Max</Text>
                    <Text style={s.vitalStatValue}>{vitals.temp.max}°C</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* ── Sparkline charts ── */}
        {options.includeCharts && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>24-Hour Trends</Text>
            <View style={s.chartsRow}>
              {options.includeHR && (
                <View style={s.chartBox}>
                  <Text style={s.chartTitle}>Heart Rate (bpm)</Text>
                  <PdfSparkline data={sparklines.hr} color="#F59E0B" />
                </View>
              )}
              {options.includeSpo2 && (
                <View style={s.chartBox}>
                  <Text style={s.chartTitle}>SpO₂ (%)</Text>
                  <PdfSparkline data={sparklines.spo2} color="#38BDF8" />
                </View>
              )}
              {options.includeTemp && (
                <View style={s.chartBox}>
                  <Text style={s.chartTitle}>Temperature (°C)</Text>
                  <PdfSparkline data={sparklines.temp} color="#FB923C" />
                </View>
              )}
            </View>
            <Text style={{ fontSize: 7, color: C.muted, marginTop: 4 }}>
              Green dot = maximum value · Red dot = minimum value
            </Text>
          </View>
        )}

        {/* ── Alerts & Anomalies ── */}
        {options.includeAlerts && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Alerts &amp; Anomalies</Text>
            {alerts.length === 0 ? (
              <Text style={s.noAlerts}>No alerts recorded in this period.</Text>
            ) : (
              alerts.slice(0, 12).map((alert) => (
                <View key={alert.id} style={s.alertItem}>
                  <AlertBadge severity={alert.severity} />
                  <View style={s.alertContent}>
                    <Text style={s.alertMessage}>{alert.message}</Text>
                    <Text style={s.alertTime}>
                      {alert.timestamp.toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </Text>
                  </View>
                  {alert.acknowledged && (
                    <Text style={s.alertAck}>✓ Acknowledged</Text>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {/* ── Footer ── */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Generated: {data.generatedAt}</Text>
          <Text style={s.footerBrand}>D3 Healthcare — Confidential Medical Record</Text>
          <Text
            style={s.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
