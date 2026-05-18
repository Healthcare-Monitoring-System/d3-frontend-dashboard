import userEvent from '@testing-library/user-event';
import { render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminAssignmentsPage from '../page';

const mocks = vi.hoisted(() => ({
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  fetchPatients: vi.fn(),
  fetchDoctors: vi.fn(),
  addCareTeamMember: vi.fn(),
  removeCareTeamMember: vi.fn(),
  apiFetch: vi.fn(),
  patients: [] as Array<Record<string, unknown>>,
  doctors: [] as Array<Record<string, unknown>>,
}));

vi.mock('@/components/layout/RoleLayout', () => ({
  RoleLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/components/layout/DashboardShell', () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
}));

vi.mock('@/components/notifications/ToastProvider', () => ({
  useToast: () => ({
    success: mocks.toastSuccess,
    error: mocks.toastError,
  }),
}));

vi.mock('@/lib/stores/patientStore', () => ({
  usePatientStore: () => ({
    patients: mocks.patients,
    fetchPatients: mocks.fetchPatients,
  }),
}));

vi.mock('@/lib/stores/doctorStore', () => ({
  useDoctorStore: () => ({
    doctors: mocks.doctors,
    fetchDoctors: mocks.fetchDoctors,
  }),
}));

vi.mock('@/lib/api/backend/careTeamApi', () => ({
  addCareTeamMember: mocks.addCareTeamMember,
  removeCareTeamMember: mocks.removeCareTeamMember,
}));

vi.mock('@/lib/api/backend/http', () => ({
  apiFetch: mocks.apiFetch,
}));

function seedData() {
  mocks.doctors = [
    {
      id: 'doctor-1',
      name: 'Dr. Asha Perera',
      email: 'asha@example.com',
      role: 'doctor',
      organizationId: 'org-1',
      organizationName: 'City Hospital',
    },
    {
      id: 'doctor-2',
      name: 'Dr. Nimal Silva',
      email: 'nimal@example.com',
      role: 'doctor',
      organizationId: 'org-2',
      organizationName: 'Metro Clinic',
    },
  ];

  mocks.patients = [
    {
      id: 'patient-1',
      name: 'Kamal Fernando',
      email: 'kamal@example.com',
      condition: 'Hypertension',
      status: 'warning',
      organizationId: 'org-1',
      isAssigned: false,
      assignedDoctors: [],
      devices: [],
    },
    {
      id: 'patient-2',
      name: 'Mala Dias',
      email: 'mala@example.com',
      condition: 'Diabetes',
      status: 'normal',
      organizationId: 'org-1',
      isAssigned: true,
      assignedDoctors: [{ id: 'doctor-1', name: 'Dr. Asha Perera', relationship: 'primary' }],
      devices: [],
    },
    {
      id: 'patient-3',
      name: 'Ruwan Jayasekara',
      email: 'ruwan@example.com',
      condition: 'Asthma',
      status: 'critical',
      organizationId: 'org-2',
      isAssigned: false,
      assignedDoctors: [],
      devices: [],
    },
  ];
}

beforeEach(() => {
  seedData();
  mocks.fetchPatients.mockClear();
  mocks.fetchDoctors.mockClear();
  mocks.addCareTeamMember.mockClear();
  mocks.removeCareTeamMember.mockClear();
  mocks.apiFetch.mockClear();
  mocks.fetchPatients.mockResolvedValue(undefined);
  mocks.fetchDoctors.mockResolvedValue(undefined);
  mocks.addCareTeamMember.mockResolvedValue({});
  mocks.removeCareTeamMember.mockResolvedValue(undefined);
  mocks.apiFetch.mockResolvedValue([
    { id: 'org-1', name: 'City Hospital' },
    { id: 'org-2', name: 'Metro Clinic' },
  ]);
  mocks.toastSuccess.mockReset();
  mocks.toastError.mockReset();
});

describe('AdminAssignmentsPage', () => {
  it('loads doctors, patients, and organizations on mount', async () => {
    render(<AdminAssignmentsPage />);

    expect(screen.getByRole('heading', { name: 'Assignments' })).toBeInTheDocument();
    await waitFor(() => expect(mocks.fetchPatients).toHaveBeenCalledTimes(1));
    expect(mocks.fetchDoctors).toHaveBeenCalledTimes(1);
    expect(mocks.apiFetch).toHaveBeenCalledWith('/organizations');
  });

  it('shows unassigned patients and current doctor assignments', () => {
    render(<AdminAssignmentsPage />);

    expect(screen.getByText('Unassigned Patients')).toBeInTheDocument();
    expect(screen.getByText('Kamal Fernando')).toBeInTheDocument();
    expect(screen.getByText('Ruwan Jayasekara')).toBeInTheDocument();
    expect(screen.getByText('Mala Dias')).toBeInTheDocument();
    expect(screen.getByText('1 patient')).toBeInTheDocument();
  });

  it('filters doctors by search text and organization', async () => {
    const user = userEvent.setup();
    render(<AdminAssignmentsPage />);

    await user.type(screen.getByPlaceholderText('Search doctors by name…'), 'nimal');

    expect(screen.queryByText('Dr. Asha Perera')).not.toBeInTheDocument();
    expect(screen.getByText('Dr. Nimal Silva')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filter by organization'), 'City Hospital');

    expect(screen.getByText('No doctors match the current filters.')).toBeInTheDocument();
  });

  it('assigns only an unassigned patient from the same organization', async () => {
    const user = userEvent.setup();
    render(<AdminAssignmentsPage />);

    await user.click(screen.getAllByRole('button', { name: '+ Assign Patient' })[0]);

    const dialog = await screen.findByRole('dialog', {
      name: 'Assign Patient to Dr. Asha Perera',
    });
    const patientSelect = within(dialog).getByLabelText('Select Patient');

    expect(within(patientSelect).getByRole('option', { name: 'Kamal Fernando — warning' })).toBeInTheDocument();
    expect(within(patientSelect).queryByRole('option', { name: /Mala Dias/ })).not.toBeInTheDocument();
    expect(within(patientSelect).queryByRole('option', { name: /Ruwan Jayasekara/ })).not.toBeInTheDocument();

    await user.selectOptions(patientSelect, 'patient-1');
    await user.click(within(dialog).getByRole('button', { name: 'Assign' }));

    await waitFor(() => {
      expect(mocks.addCareTeamMember).toHaveBeenCalledWith('patient-1', 'doctor-1', 'primary');
    });
    expect(mocks.fetchPatients).toHaveBeenCalledTimes(2);
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Patient assigned',
      'Patient has been assigned to Dr. Asha Perera.',
    );
  });

  it('removes a patient from a doctor care team', async () => {
    const user = userEvent.setup();
    render(<AdminAssignmentsPage />);

    await user.click(screen.getByRole('button', { name: 'Unassign Mala Dias' }));

    await waitFor(() => {
      expect(mocks.removeCareTeamMember).toHaveBeenCalledWith('patient-2', 'doctor-1');
    });
    expect(mocks.fetchPatients).toHaveBeenCalledTimes(2);
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Unassigned', 'Mala Dias removed from care team.');
  });
});
