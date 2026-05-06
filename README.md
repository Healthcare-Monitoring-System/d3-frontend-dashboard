# Healthcare Monitoring System - Frontend Dashboard

The dedicated frontend service for the Healthcare Monitoring System. Built leveraging the Next.js App Router, it provides highly responsive, role-based interfaces with a strictly managed internal design system, ensuring reliable data visualization and robust state management.

## Production Deployment Status

**Server**: 52.77.254.88 (AWS EC2 k3s) | **Namespace**: d2 | **Service**: d3-frontend:3000 | **NodePort**: 30000

### Open The Frontend

The reliable access method is an SSH tunnel:

```bash
ssh -L 3000:127.0.0.1:30000 ec2
```

Then open:

```text
http://127.0.0.1:3000
```

The direct public URL is:

```text
http://52.77.254.88:30000
```

That direct URL only works if the AWS security group allows inbound TCP `30000`. If it times out, the frontend can still be healthy; use the SSH tunnel above or intentionally open the port in AWS.

### Verify Deployment
```bash
# SSH to server
ssh ec2

# Check all services in d2 namespace
sudo kubectl get all -n d2

# View frontend status
sudo kubectl get pods -n d2 -l app=d3-frontend -o wide
sudo kubectl logs -n d2 -l app=d3-frontend --tail=20

# Test connectivity (from server)
curl -I http://127.0.0.1:30000
```

**For detailed verification commands, see [DEPLOY.md](./DEPLOY.md)**

## System Architecture

The application adopts a modular route-group architecture using the Next.js App Router for optimal layout sharing and access control:

- **`(auth)`**: Standardized login and registration flows.
- **`(admin)`**: Administrative dashboard for high-level system oversight and global configurations.
- **`(doctor)`**: Dedicated views for doctors to manage patients, view medical histories, and process active monitoring alerts.
- **`(patient)`**: Accessible interfaces for patients to view personal health statuses, historical data, and direct communications.

## Tech Stack & Core Libraries

- **Framework**: [Next.js 16](https://nextjs.org) (App Router) & React 19
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) with utility class merging via `tailwind-merge` & `clsx`
- **Component Primitives**: [Headless UI](https://headlessui.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) for global state and configurations
- **Data Visualization**: [Recharts](https://recharts.org/) for rendering health metrics and historical data tables
- **Real-time Connectivity**: `socket.io-client` for live monitoring and alert sync
- **Audio/PDF Handlers**: `howler` for notification sounds & `@react-pdf/renderer` for generating reports
- **Testing**: Vitest & React Testing Library integration

## UI & Design System

Recent refactoring introduced a structured UI component approach, effectively separating layout logic from standard view models:

- **Standardized Components**: Reusable `Table`, `SegmentedControl`, Buttons, and Cards built with CSS custom properties.
- **System States**: Globally implemented `Skeleton` loading layouts, structured `EmptyState` fallbacks, and a `ToastProvider` for uniform notification feedback.
- **Micro-Interactions**: Predictable keyboard navigation, active press animations, and optimized transition lifecycles for modals.

## Getting Started

### Prerequisites

Node.js (v20+ recommended) and `npm`, `yarn`, `pnpm`, or `bun`.

### Installation

Install all project dependencies:

```bash
npm install
```

### Development Server

Start the application on localhost:

```bash
npm run dev
```

The system will be accessible at [http://localhost:3000](http://localhost:3000).

## Testing

The project implements a Vitest test suite combined with the React Testing Library for standardizing component outputs.

Run the test suite:

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

Generate coverage:

```bash
npm run test:coverage
```
