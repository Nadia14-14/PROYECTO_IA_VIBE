import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { readWorkspace } from '@/lib/account.functions';
import { CloudTaskProvider } from '@/components/nadtask/task-provider';
import { AccountProvider } from '@/components/nadtask/account-provider';
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: '/auth' });
    return { user: data.user };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData({ queryKey: ['workspace', context.user.id], queryFn: () => readWorkspace() }),
  component: ProtectedWorkspace,
});
function ProtectedWorkspace() {
  const initial = Route.useLoaderData(); const { user } = Route.useRouteContext();
  return <AccountProvider key={user.id} email={user.email ?? ''}><CloudTaskProvider initial={initial}><Outlet /></CloudTaskProvider></AccountProvider>;
}
