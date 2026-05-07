/**
 * Component Showcase - MediPulse Design System
 * Demo page for testing all reusable components
 */

'use client';

import React, { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Table } from '@/components/ui/Table';
import { Dropdown } from '@/components/ui/Dropdown';
import { Checkbox } from '@/components/ui/Checkbox';
import { Switch } from '@/components/ui/Switch';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VitalCard } from '@/components/ui/VitalCard';
import { Spinner } from '@/components/ui/Spinner';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { UserMenu } from '@/components/layout/UserMenu';
import { LiveIndicator } from '@/components/layout/LiveIndicator';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { PatientCard } from '@/components/medical/PatientCard';
import { AlertItem } from '@/components/medical/AlertItem';
import { LineChart } from '@/components/charts/LineChart';
import { TimeRangeSelector, TimeRange } from '@/components/charts/TimeRangeSelector';
import { SparkLine } from '@/components/charts/SparkLine';
import { ToastContainer, type ToastMessage } from '@/components/notifications/ToastContainer';
import { SoundSettings } from '@/components/notifications/SoundSettings';
import { ConnectionBanner } from '@/components/notifications/ConnectionBanner';
import { SkeletonCard, SkeletonTable, SkeletonChart } from '@/components/notifications/Skeleton';
import { EmptyPatientList, EmptyAlertList, EmptyDeviceList } from '@/components/notifications/EmptyState';

const SAMPLE_BASE_MS = Date.parse('2026-05-02T12:00:00.000Z');
const SAMPLE_NOW = new Date(SAMPLE_BASE_MS);
const SAMPLE_ONE_HOUR_AGO = new Date(SAMPLE_BASE_MS - 60 * 60_000);
const SAMPLE_TWO_HOURS_AGO = new Date(SAMPLE_BASE_MS - 2 * 60 * 60_000);
const SAMPLE_THIRTY_MINUTES_AGO = new Date(SAMPLE_BASE_MS - 30 * 60_000);

const SAMPLE_VITALS = {
  pulse_rate: 78,
  spo2: 98,
  temperature: 36.8,
  motion_data: 'Active',
  timestamp: SAMPLE_NOW.toISOString(),
};

const SAMPLE_CHART_DATA = Array.from({ length: 12 }, (_, i) => ({
  timestamp: new Date(SAMPLE_BASE_MS - (11 - i) * 300000).toISOString(),
  value: 70 + ((i * 7) % 20),
}));

const SAMPLE_SPARKLINE_DATA = Array.from({ length: 24 }, (_, i) => 70 + ((i * 5) % 30));

export default function ComponentShowcase() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [checkboxChecked, setCheckboxChecked] = useState(false);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [volume, setVolume] = useState(70);
  const [isOnline, setIsOnline] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sample data
  const tableData = [
    { id: 1, name: 'John Doe', status: 'Active', role: 'Doctor', email: 'john@hospital.com' },
    { id: 2, name: 'Jane Smith', status: 'Active', role: 'Patient', email: 'jane@hospital.com' },
    { id: 3, name: 'Bob Johnson', status: 'Inactive', role: 'Admin', email: 'bob@hospital.com' },
  ];

  const dropdownItems = [
    { label: 'View Profile', value: 'profile' },
    { label: 'Settings', value: 'settings' },
    { label: 'Logout', value: 'logout' },
  ];

  const addToast = (variant: 'success' | 'error' | 'warning' | 'info') => {
    const messages = {
      success: 'Operation completed successfully!',
      error: 'An error occurred. Please try again.',
      warning: 'Please check your input.',
      info: 'New update available.',
    };

    const newToast = {
      id: Date.now().toString(),
      variant,
      message: messages[variant],
      title: variant.charAt(0).toUpperCase() + variant.slice(1),
    };

    setToasts((prev) => [...prev, newToast]);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 5000);
  };

  return (
    <div className="flex min-h-screen overflow-hidden">
      {/* Sidebar — natural width on desktop, fixed overlay on mobile */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        role="doctor"
      />

      {/* Right side: connection banner + topbar + scrollable content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Connection Banner */}
        <ConnectionBanner isOnline={isOnline} />

        {/* Top Bar */}
        <TopBar role="doctor" title="Component Showcase" />

        {/* Toast Container */}
        <ToastContainer
          toasts={toasts}
          onRemove={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />

        {/* Scrollable Main Content */}
        <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 lg:p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold text-text-primary">MediPulse Components</h1>
            <p className="text-text-muted mt-2">Testing all reusable components</p>
          </div>
          <div className="flex items-center gap-4">
            <LiveIndicator isConnected={isOnline} />
            <ThemeToggle />
            <UserMenu
              user={{
                name: 'Dr. Sarah Johnson',
                email: 'sarah.johnson@hospital.com',
                role: 'doctor',
              }}
            />
          </div>
        </div>

        {/* Section: Alerts */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Alerts</h2>
          <div className="grid gap-4">
            <Alert variant="success" title="Success" dismissible>
              Your changes have been saved successfully.
            </Alert>
            <Alert variant="error" title="Error" dismissible>
              Failed to connect to the server. Please try again.
            </Alert>
            <Alert variant="warning" title="Warning">
              Your session will expire in 5 minutes.
            </Alert>
            <Alert variant="info" title="Info">
              System maintenance scheduled for tonight at 2 AM.
            </Alert>
          </div>
        </section>

        {/* Section: Buttons & Inputs */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Buttons & Inputs</h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">Primary Button</Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="outline">Outline Button</Button>
                <Button variant="danger">Danger Button</Button>
                <Button variant="primary" disabled>Disabled Button</Button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Email" type="email" placeholder="Enter your email" />
                <Input label="Password" type="password" placeholder="Enter password" />
                <Input label="With Error" error="This field is required" />
                <Input label="Disabled" disabled value="Disabled input" />
              </div>
            </div>
          </Card>
        </section>

        {/* Section: Badges & Status */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Badges & Status</h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Badge>Default Badge</Badge>
                <StatusBadge status="normal" />
                <StatusBadge status="warning" />
                <StatusBadge status="critical" />
              </div>
            </div>
          </Card>
        </section>

        {/* Section: Table */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Table</h2>
          <Table
            data={tableData}
            columns={[
              { key: 'name', header: 'Name', sortable: true },
              { key: 'email', header: 'Email' },
              { key: 'role', header: 'Role', sortable: true },
              { key: 'status', header: 'Status', sortable: true },
            ]}
          />
        </section>

        {/* Section: Form Controls */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Form Controls</h2>
          <Card>
            <div className="space-y-6">
              <Checkbox
                checked={checkboxChecked}
                onChange={(e) => setCheckboxChecked(e.target.checked)}
                label="Accept terms and conditions"
                description="You must agree to continue"
              />
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Enable notifications</div>
                  <div className="text-sm text-text-muted">Get alerts for critical events</div>
                </div>
                <Switch
                  checked={switchChecked}
                  onChange={setSwitchChecked}
                  size="md"
                />
              </div>
              <Dropdown
                items={dropdownItems}
                trigger={<Button variant="outline">Actions Dropdown</Button>}
              />
            </div>
          </Card>
        </section>

        {/* Section: Vitals */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Vitals Display</h2>
          <VitalsGrid vitals={SAMPLE_VITALS} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <VitalCard
              label="Heart Rate"
              value="78"
              unit="bpm"
              status="normal"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              }
            />
            <VitalCard label="SpO2" value="98" unit="%" status="normal" />
            <VitalCard label="Temperature" value="38.5" unit="°C" status="critical" />
          </div>
        </section>

        {/* Section: Medical Cards */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Medical Cards</h2>
          <div className="grid lg:grid-cols-2 gap-4">
            <PatientCard
              patient={{
                id: 'P-2024-001',
                name: 'John Doe',
                age: 45,
                gender: 'M',
                status: 'normal',
                lastUpdate: SAMPLE_NOW,
              }}
            />
            <PatientCard
              patient={{
                id: 'P-2024-002',
                name: 'Jane Smith',
                age: 32,
                gender: 'F',
                status: 'warning',
                lastUpdate: SAMPLE_ONE_HOUR_AGO,
              }}
            />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <DeviceStatusCard
              deviceName="Smart Watch Pro"
              deviceType="Wearable Device"
              status="online"
              lastSync={SAMPLE_NOW}
              batteryLevel={85}
            />
            <DeviceStatusCard
              deviceName="BP Monitor"
              deviceType="Blood Pressure Monitor"
              status="offline"
              lastSync={SAMPLE_TWO_HOURS_AGO}
              batteryLevel={15}
            />
          </div>
        </section>

        {/* Section: Alerts & Notifications */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Alert Items</h2>
          <div className="space-y-3">
            <AlertItem
              severity="critical"
              message="Heart rate exceeded 120 bpm"
              timestamp={SAMPLE_NOW}
              patientName="John Doe (P-2024-001)"
              onAcknowledge={() => alert('Alert acknowledged')}
            />
            <AlertItem
              severity="warning"
              message="Blood pressure reading is slightly elevated"
              timestamp={SAMPLE_THIRTY_MINUTES_AGO}
              patientName="Jane Smith (P-2024-002)"
              acknowledged
            />
            <AlertItem
              severity="info"
              message="Daily vitals report available"
              timestamp={SAMPLE_ONE_HOUR_AGO}
            />
          </div>
        </section>

        {/* Section: Charts */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Charts</h2>
          <div className="flex items-center gap-4">
            <TimeRangeSelector value={timeRange} onChange={setTimeRange} />
          </div>
          <LineChart
            data={SAMPLE_CHART_DATA}
            title="Heart Rate Trends"
            yAxisLabel="BPM"
            color="var(--color-navy)"
            showArea
            normalRange={{ min: 60, max: 100 }}
          />
          <Card>
            <h3 className="font-heading font-semibold text-navy mb-4">24-Hour SparkLines</h3>
            <div className="grid sm:grid-cols-3 gap-6">
              <div>
                <div className="text-sm text-text-muted mb-2">Heart Rate</div>
                <SparkLine data={SAMPLE_SPARKLINE_DATA} color="var(--color-chart-primary)" />
              </div>
              <div>
                <div className="text-sm text-text-muted mb-2">SpO2</div>
                <SparkLine data={SAMPLE_SPARKLINE_DATA.map((v) => v + 20)} color="var(--color-chart-quaternary)" />
              </div>
              <div>
                <div className="text-sm text-text-muted mb-2">Temperature</div>
                <SparkLine data={SAMPLE_SPARKLINE_DATA.map((v) => 36 + v / 50)} color="var(--color-chart-tertiary)" />
              </div>
            </div>
          </Card>
        </section>

        {/* Section: Sound Settings */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Sound Settings</h2>
          <Card>
            <SoundSettings
              enabled={soundEnabled}
              volume={volume}
              onEnabledChange={setSoundEnabled}
              onVolumeChange={setVolume}
            />
          </Card>
        </section>

        {/* Section: Loading States */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Loading States</h2>
          <div className="flex items-center gap-6">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <SkeletonCard />
            <SkeletonChart />
          </div>
          <SkeletonTable rows={3} />
        </section>

        {/* Section: Empty States */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Empty States</h2>
          <div className="grid lg:grid-cols-3 gap-4">
            <Card>
              <EmptyPatientList />
            </Card>
            <Card>
              <EmptyAlertList />
            </Card>
            <Card>
              <EmptyDeviceList />
            </Card>
          </div>
        </section>

        {/* Section: Interactive Controls */}
        <section className="space-y-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary">Interactive Controls</h2>
          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
                <Button variant="secondary" onClick={() => addToast('success')}>
                  Show Success Toast
                </Button>
                <Button variant="outline" onClick={() => addToast('error')}>
                  Show Error Toast
                </Button>
                <Button variant="outline" onClick={() => addToast('warning')}>
                  Show Warning Toast
                </Button>
                <Button variant="outline" onClick={() => addToast('info')}>
                  Show Info Toast
                </Button>
                <Button
                  variant={isOnline ? 'danger' : 'primary'}
                  onClick={() => setIsOnline(!isOnline)}
                >
                  Toggle {isOnline ? 'Offline' : 'Online'}
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Sample Modal"
        >
          <div className="space-y-4">
            <p className="text-text-secondary">
              This is a sample modal dialog. You can put any content here including forms,
              alerts, or other components.
            </p>
            <Alert variant="info">
              Modals are useful for focused interactions!
            </Alert>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setModalOpen(false)}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
        </div>
        </div>
      </div>
    </div>
  );
}
