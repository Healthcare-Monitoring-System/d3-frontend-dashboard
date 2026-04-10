'use client';

/**
 * Component Showcase Page
 * Demonstrates all Phase 2 D3 Healthcare components
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { VitalCard } from '@/components/ui/VitalCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Toast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { APP_NAME } from '@/lib/utils/constants';

export default function ComponentsPage() {
  const [showModal, setShowModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [inputValue, setInputValue] = useState('');

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-heading font-bold text-navy">
            {APP_NAME}
          </h1>
          <p className="text-xl text-text-secondary">
            Phase 2: Component Library Showcase
          </p>
          <Badge variant="success" dot>
            All Components Operational
          </Badge>
        </div>

        {/* Buttons */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Buttons</h2>
          <Card padding="lg">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Button Variants</h3>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Button Sizes</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Button States</h3>
                <div className="flex flex-wrap gap-3">
                  <Button isLoading>Loading</Button>
                  <Button disabled>Disabled</Button>
                  <Button
                    leftIcon={
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" />
                      </svg>
                    }
                  >
                    With Icon
                  </Button>
                  <Button fullWidth>Full Width</Button>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Input Fields */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Input Fields</h2>
          <Card padding="lg">
            <div className="grid md:grid-cols-2 gap-6">
              <Input
                label="Email Address"
                type="email"
                placeholder="doctor@hospital.com"
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                helperText="Minimum 8 characters"
              />
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+1 (555) 000-0000"
                leftIcon={
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                }
              />
              <Input
                label="Patient ID"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                error={inputValue.length > 0 && inputValue.length < 3 ? 'Minimum 3 characters' : ''}
              />
            </div>
          </Card>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Cards</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="default">
              <CardHeader title="Default Card" description="With glassmorphism effect" />
              <CardContent>
                <p className="text-text-secondary">
                  This card uses the default styling with backdrop blur.
                </p>
              </CardContent>
            </Card>

            <Card variant="bordered">
              <CardHeader title="Bordered Card" description="Emphasized borders" />
              <CardContent>
                <p className="text-text-secondary">
                  This card has a solid background with prominent borders.
                </p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader title="Elevated Card" description="With shadow" />
              <CardContent>
                <p className="text-text-secondary">
                  This card has an elevated appearance with shadow.
                </p>
              </CardContent>
              <CardFooter>
                <Button size="sm" variant="outline">
                  Action
                </Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Badges</h2>
          <Card padding="lg">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Badge Variants</h3>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="default">Default</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="danger">Danger</Badge>
                  <Badge variant="info">Info</Badge>
                  <Badge variant="outline">Outline</Badge>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Badge Sizes</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge size="sm">Small</Badge>
                  <Badge size="md">Medium</Badge>
                  <Badge size="lg">Large</Badge>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">With Status Dots</h3>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="success" dot>
                    Active
                  </Badge>
                  <Badge variant="warning" dot>
                    Pending
                  </Badge>
                  <Badge variant="danger" dot>
                    Offline
                  </Badge>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Vital Cards */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Vital Cards</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <VitalCard
              label="Heart Rate"
              value={72}
              unit="bpm"
              status="normal"
              trend="stable"
              lastUpdated="2 min ago"
              icon={
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              }
            />

            <VitalCard
              label="SpO2"
              value={94}
              unit="%"
              status="warning"
              trend="down"
              lastUpdated="1 min ago"
            />

            <VitalCard
              label="Temperature"
              value={39.2}
              unit="°C"
              status="critical"
              trend="up"
              lastUpdated="30 sec ago"
            />
          </div>
        </section>

        {/* Status Badges */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Status Badges</h2>
          <Card padding="lg">
            <div className="flex flex-wrap gap-4">
              <StatusBadge status="normal" />
              <StatusBadge status="warning" />
              <StatusBadge status="critical" />
              <StatusBadge status="normal" showIcon={false} />
            </div>
          </Card>
        </section>

        {/* Spinners */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">Spinners</h2>
          <Card padding="lg">
            <div className="flex flex-wrap items-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <Spinner size="sm" />
                <span className="text-sm text-text-muted">Small</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Spinner size="md" />
                <span className="text-sm text-text-muted">Medium</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Spinner size="lg" />
                <span className="text-sm text-text-muted">Large</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Spinner size="xl" />
                <span className="text-sm text-text-muted">Extra Large</span>
              </div>
            </div>
          </Card>
        </section>

        {/* Interactive Components */}
        <section>
          <h2 className="text-3xl font-heading font-bold text-navy mb-6">
            Interactive Components
          </h2>
          <Card padding="lg">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Modal</h3>
                <Button onClick={() => setShowModal(true)}>Open Modal</Button>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-navy mb-3">Toast Notification</h3>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => setShowToast(true)}>
                    Show Toast
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Footer */}
        <div className="text-center pt-12 pb-6">
          <p className="text-text-muted">
            Phase 2: Component Library Complete ✓
          </p>
        </div>
      </div>

      {/* Modal Example */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Example Modal"
        description="This is a modal dialog demonstartion"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowModal(false)}>Confirm</Button>
          </>
        }
      >
        <p className="text-text-secondary">
          This modal can be closed by clicking the X button, pressing Escape, or clicking outside
          the modal.
        </p>
      </Modal>

      {/* Toast Example */}
      {showToast && (
        <div className="fixed bottom-4 right-4 z-50">
          <Toast
            variant="success"
            title="Success!"
            message="Component library is working perfectly."
            duration={5000}
            onClose={() => setShowToast(false)}
          />
        </div>
      )}
    </div>
  );
}
