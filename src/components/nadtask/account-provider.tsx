import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { readProfile } from '@/lib/account.functions';
const AccountContext = createContext({ name: 'Mi cuenta', avatar: '', email: '' });
export function AccountProvider({ email, children }: { email: string; children: ReactNode }) {
  const read = useServerFn(readProfile);
  const { data } = useQuery({ queryKey: ['profile'], queryFn: () => read() });
  return <AccountContext.Provider value={{ name: data?.display_name || email.split('@')[0] || 'Mi cuenta', avatar: data?.avatar_data ?? '', email }}>{children}</AccountContext.Provider>;
}
export const useAccount = () => useContext(AccountContext);
export function AccountAvatar() { const account = useAccount(); return account.avatar ? <img className="avatar object-cover" src={account.avatar} alt="Foto de perfil" /> : <span className="avatar">{account.name.split(' ').slice(0,2).map(word => word[0]).join('').toUpperCase()}</span>; }