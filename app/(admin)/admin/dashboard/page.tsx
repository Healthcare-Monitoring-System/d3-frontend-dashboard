'use client';

export default function AdminDashboardPage() {
  return (
    <button
      onClick={() => alert('CLICK WORKS')}
      style={{ padding: 20, background: 'blue', color: 'white' }}
    >
      TEST BUTTON
    </button>
  );
}