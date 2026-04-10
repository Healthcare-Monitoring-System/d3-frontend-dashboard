'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/lib/stores/themeStore';
import { generateVitalReading, mockPatients, mockDevices } from '@/lib/api/mock/mockData';
import { APP_NAME } from '@/lib/utils/constants';

export default function Home() {
  const { theme, toggleTheme } = useThemeStore();

  // Apply theme on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  // Generate test vital data
  const testVital = generateVitalReading('P001');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-normal animate-pulse"></div>
            <span className="text-sm text-text-muted font-medium uppercase tracking-wide">
              System Online
            </span>
          </div>
          
          <h1 className="text-5xl font-heading font-bold text-navy">
            {APP_NAME}
          </h1>
          
          <p className="text-xl text-text-secondary">
            Phase 1: Foundation & Infrastructure Setup
          </p>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-normal-bg border border-normal/20 rounded-lg">
            <svg className="w-5 h-5 text-normal" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-normal font-semibold">Phase 1 Complete</span>
          </div>
        </div>

        {/* Theme Toggle */}
        <div className="flex justify-center">
          <button
            onClick={toggleTheme}
            className="px-6 py-3 bg-sky hover:bg-sky-dark text-navy rounded-xl font-medium transition-colors duration-200 shadow-lg"
          >
            Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
          </button>
        </div>

        {/* Test Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Color Palette Test */}
          <div className="p-6 bg-card-bg border border-card-border rounded-2xl backdrop-blur-sm shadow-lg">
            <h3 className="text-lg font-heading font-semibold text-navy mb-4">
              Color Palette
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-sky border"></div>
                <span className="text-sm text-text-secondary">Sky Blue</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-navy border"></div>
                <span className="text-sm text-text-secondary">Navy</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-critical border"></div>
                <span className="text-sm text-text-secondary">Critical</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-warning border"></div>
                <span className="text-sm text-text-secondary">Warning</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-normal border"></div>
                <span className="text-sm text-text-secondary">Normal</span>
              </div>
            </div>
          </div>

          {/* Mock Data Test */}
          <div className="p-6 bg-card-bg border border-card-border rounded-2xl backdrop-blur-sm shadow-lg">
            <h3 className="text-lg font-heading font-semibold text-navy mb-4">
              Mock Data
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-muted">Patients:</span>
                <span className="font-semibold text-navy">{mockPatients.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Devices:</span>
                <span className="font-semibold text-navy">{mockDevices.length}</span>
              </div>
              <div className="pt-3 border-t border-card-border">
                <p className="text-text-muted mb-2">Sample Vital:</p>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Heart Rate:</span>
                    <span className="font-mono text-navy">{testVital.pulse_rate} bpm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">SpO2:</span>
                    <span className="font-mono text-navy">{testVital.spo2}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Temp:</span>
                    <span className="font-mono text-navy">{testVital.temperature}°C</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Typography Test */}
          <div className="p-6 bg-card-bg border border-card-border rounded-2xl backdrop-blur-sm shadow-lg">
            <h3 className="text-lg font-heading font-semibold text-navy mb-4">
              Typography
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-text-muted mb-1">Heading (Poppins)</p>
                <p className="text-2xl font-heading font-bold text-navy">Aa</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Body (DM Sans)</p>
                <p className="text-base text-text-primary">The quick brown fox</p>
              </div>
              <div>
                <p className="text-xs text-text-muted mb-1">Text Hierarchy</p>
                <p className="text-sm text-text-primary">Primary</p>
                <p className="text-sm text-text-secondary">Secondary</p>
                <p className="text-sm text-text-muted">Muted</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-critical-bg border border-critical/20 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-critical"></div>
              <span className="font-semibold text-critical">Critical Status</span>
            </div>
          </div>
          <div className="p-4 bg-warning-bg border border-warning/20 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-warning"></div>
              <span className="font-semibold text-warning">Warning Status</span>
            </div>
          </div>
          <div className="p-4 bg-normal-bg border border-normal/20 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-normal"></div>
              <span className="font-semibold text-normal">Normal Status</span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="p-8 bg-sky-pale border border-sky/30 rounded-2xl">
          <h3 className="text-xl font-heading font-semibold text-navy mb-4">
            ✅ Phase 1 Completed
          </h3>
          <ul className="space-y-2 text-text-secondary">
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>Dependencies installed (Zustand, Socket.IO, Recharts, etc.)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>D3 color palette configured in Tailwind CSS</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>Fonts configured (DM Sans body, Poppins headings)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>Folder structure created (stores, types, utils, mock data)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>Mock data generator created with D1-format vitals</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-normal">✓</span>
              <span>Theme system working (dark/light mode)</span>
            </li>
          </ul>
          <div className="mt-6 pt-6 border-t border-sky/30">
            <p className="text-navy font-semibold">
              Next: Phase 2 - Build Reusable Component Library
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
