/**
 * Dropdown Component - D3 Healthcare Design System
 * Accessible dropdown menu with keyboard navigation
 */

'use client';

import React from 'react';
import { Menu, Transition } from '@headlessui/react';
import { cn } from '@/lib/utils/cn';

export interface DropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}

export interface DropdownProps {
  items: DropdownItem[];
  trigger: React.ReactNode;
  align?: 'left' | 'right';
  width?: string;
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  items,
  trigger,
  align = 'right',
  width = 'w-56',
  className,
}) => {
  return (
    <Menu as="div" className={cn('relative inline-block text-left', className)}>
      <Menu.Button as={React.Fragment}>{trigger}</Menu.Button>

      <Transition
        as={React.Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items
          className={cn(
            'absolute z-50 mt-2 rounded-xl bg-surface shadow-lg ring-1 ring-ring-subtle focus:outline-none border border-card-border',
            align === 'right' ? 'right-0' : 'left-0',
            width
          )}
        >
          <div className="py-1">
            {items.map((item, index) => (
              <Menu.Item key={item.value} disabled={item.disabled}>
                {({ active, disabled }) => (
                  <button
                    onClick={item.onClick}
                    className={cn(
                      'group flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      active && !disabled && 'bg-sky-pale text-text-primary',
                      disabled && 'opacity-50 cursor-not-allowed',
                      !active && !disabled && 'text-text-primary',
                      index === 0 && 'rounded-t-xl',
                      index === items.length - 1 && 'rounded-b-xl'
                    )}
                    disabled={disabled}
                  >
                    {item.icon && <span className="shrink-0">{item.icon}</span>}
                    <span className="flex-1 text-left">{item.label}</span>
                  </button>
                )}
              </Menu.Item>
            ))}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
};

Dropdown.displayName = 'Dropdown';
