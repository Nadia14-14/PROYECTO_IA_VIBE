import { createFileRoute, redirect } from '@tanstack/react-router';
import { legacyAppDestination } from '@/lib/legacy-app-path';

export const Route = createFileRoute('/PROYECTO_IA_VIBE/$')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: legacyAppDestination(params._splat), replace: true });
  },
});