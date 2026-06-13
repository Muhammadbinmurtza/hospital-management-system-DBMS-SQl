import { findUserByEmail } from '../supabase/mock';
import { getSupabase, shouldUseSupabase } from '../supabase/runtime';
import { signJwt, verifyJwt } from './jwt';

export type AuthResult = { success: true; token: string } | { success: false; error: string };

export async function authenticateUser(email: string, password: string): Promise<AuthResult> {
  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error && data.session && data.user) {
        const role = (data.user.user_metadata?.role || data.user.app_metadata?.role || 'patient') as string;
        return { success: true, token: data.session.access_token };
      }

      const { data: verified, error: rpcError } = await supabase.rpc('check_user_password', {
        p_email: email,
        p_password: password
      });

      if (!rpcError && verified && verified.length > 0) {
        const user = verified[0] as { id: string; email: string; role: string; full_name: string };
        const token = signJwt({ sub: user.id, email: user.email, role: user.role });
        return { success: true, token };
      }

      return { success: false, error: error?.message || 'Invalid credentials' };
    }
  }

  const user = await findUserByEmail(email);
  if (!user) return { success: false, error: 'User not found' };
  if (user.password !== password) return { success: false, error: 'Invalid credentials' };
  const token = signJwt({ sub: user.id, email: user.email, role: user.role });
  return { success: true, token };
}

export async function validateToken(token: string) {
  const ownJwt = verifyJwt<{ sub: string; email: string; role: string }>(token);
  if (ownJwt) return ownJwt;

  if (shouldUseSupabase()) {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data.user) {
        const role = (data.user.user_metadata?.role || data.user.app_metadata?.role || 'patient') as string;
        return { sub: data.user.id, email: data.user.email || '', role };
      }
    }
  }

  return null;
}
