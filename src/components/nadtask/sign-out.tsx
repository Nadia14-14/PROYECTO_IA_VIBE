import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
export function SignOut() {
  const client = useQueryClient(); const navigate = useNavigate();
  return <Button variant="outline" onClick={async () => { await client.cancelQueries(); client.clear(); const { error } = await supabase.auth.signOut(); if (!error) await navigate({ to: '/auth', replace: true }); }}><LogOut />Cerrar sesión</Button>;
}
