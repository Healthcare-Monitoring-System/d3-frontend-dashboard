import '@testing-library/jest-dom/vitest';

process.env.NEXT_PUBLIC_SUPABASE_URL ??= 'http://localhost:54321';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??= 'local-anon-key';
process.env.NEXT_PUBLIC_API_URL ??= 'http://localhost:3001/api';
process.env.NEXT_PUBLIC_SOCKET_URL ??= 'http://localhost:3001';
process.env.NEXT_PUBLIC_SOCKETIO_URL ??= 'http://localhost:3001';
process.env.SUPABASE_SERVICE_ROLE_KEY ??= 'local-service-role-key';
