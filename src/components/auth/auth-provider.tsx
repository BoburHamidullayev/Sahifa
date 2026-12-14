"use client";
/**
 * Authentication facade.
 *  - Supabase mode: real accounts via Supabase Auth (email + password, reset emails).
 *  - Demo mode:     accounts kept in this browser only (salted SHA-256 hashes) so the
 *                   full flow can be tried without a backend. Never use demo mode in production.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uid } from "@/lib/utils";

type Result = { ok: true; info?: string; resetLink?: string } | { ok: false; error: string };

interface AuthApi {
  mode: "supabase" | "demo";
  ready: boolean;
  user: User | null;
  signUp: (d: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => Promise<Result>;
  signIn: (email: string, password: string) => Promise<Result>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<Result>;
  resetPassword: (token: string | null, password: string) => Promise<Result>;
  updateProfile: (d: Partial<Pick<User, "firstName" | "lastName" | "phone">>) => Promise<Result>;
  changePassword: (current: string, next: string) => Promise<Result>;
}

const AuthContext = createContext<AuthApi | null>(null);

// ---------------- demo store ----------------
interface DemoUser extends User {
  salt: string;
  hash: string;
}
interface DemoAuthState {
  users: DemoUser[];
  sessionUserId: string | null;
  resetTokens: Record<string, { userId: string; expires: number }>;
}
const useDemoAuth = create<DemoAuthState>()(
  persist((): DemoAuthState => ({ users: [], sessionUserId: null, resetTokens: {} }), { name: "sahifa-demo-auth", version: 1 }),
);

async function hash(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const strip = (u: DemoUser): User => ({ id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName, phone: u.phone, createdAt: u.createdAt });

const GENERIC_LOGIN_ERROR = "Email yoki parol notoʻgʻri";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sbUser, setSbUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const demo = useDemoAuth();

  // ---------------- Supabase session wiring ----------------
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setReady(true);
      return;
    }
    const sb = getBrowserSupabase()!;
    const load = async () => {
      const { data } = await sb.auth.getUser();
      const u = data.user;
      if (!u) {
        setSbUser(null);
      } else {
        const { data: p } = await sb.from("profiles").select("first_name,last_name,phone,created_at").eq("id", u.id).maybeSingle();
        setSbUser({
          id: u.id,
          email: u.email ?? "",
          firstName: p?.first_name ?? u.user_metadata?.first_name ?? "",
          lastName: p?.last_name ?? u.user_metadata?.last_name ?? "",
          phone: p?.phone ?? undefined,
          createdAt: p?.created_at ?? u.created_at,
        });
      }
      setReady(true);
    };
    load();
    const { data: sub } = sb.auth.onAuthStateChange(() => load());
    return () => sub.subscription.unsubscribe();
  }, []);

  const demoUser = useMemo(() => {
    const u = demo.users.find((x) => x.id === demo.sessionUserId);
    return u ? strip(u) : null;
  }, [demo.users, demo.sessionUserId]);

  const signUp: AuthApi["signUp"] = useCallback(async (d) => {
    const email = d.email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const sb = getBrowserSupabase()!;
      const { data, error } = await sb.auth.signUp({
        email,
        password: d.password,
        options: {
          data: { first_name: d.firstName, last_name: d.lastName, phone: d.phone },
          emailRedirectTo: `${window.location.origin}/account`,
        },
      });
      if (error) return { ok: false, error: error.message };
      if (!data.session) return { ok: true, info: "Tasdiqlash havolasi emailingizga yuborildi. Iltimos, pochtangizni tekshiring." };
      return { ok: true };
    }
    const s = useDemoAuth.getState();
    if (s.users.some((u) => u.email === email)) return { ok: false, error: "Bu email bilan hisob allaqachon mavjud" };
    const salt = uid();
    const user: DemoUser = {
      id: uid("u_"),
      email,
      firstName: d.firstName.trim(),
      lastName: d.lastName.trim(),
      phone: d.phone,
      createdAt: new Date().toISOString(),
      salt,
      hash: await hash(d.password, salt),
    };
    useDemoAuth.setState({ users: [...s.users, user], sessionUserId: user.id });
    return { ok: true };
  }, []);

  const signIn: AuthApi["signIn"] = useCallback(async (emailRaw, password) => {
    const email = emailRaw.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const { error } = await getBrowserSupabase()!.auth.signInWithPassword({ email, password });
      return error ? { ok: false, error: GENERIC_LOGIN_ERROR } : { ok: true };
    }
    const u = useDemoAuth.getState().users.find((x) => x.email === email);
    if (!u || (await hash(password, u.salt)) !== u.hash) return { ok: false, error: GENERIC_LOGIN_ERROR };
    useDemoAuth.setState({ sessionUserId: u.id });
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) await getBrowserSupabase()!.auth.signOut();
    else useDemoAuth.setState({ sessionUserId: null });
  }, []);

  const requestPasswordReset: AuthApi["requestPasswordReset"] = useCallback(async (emailRaw) => {
    const email = emailRaw.trim().toLowerCase();
    const info = "Agar bu email roʻyxatdan oʻtgan boʻlsa, parolni tiklash havolasi yuborildi.";
    if (isSupabaseConfigured) {
      await getBrowserSupabase()!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      return { ok: true, info };
    }
    // Demo: there is no email server, so the link is shown on screen.
    const u = useDemoAuth.getState().users.find((x) => x.email === email);
    if (!u) return { ok: true, info };
    const token = uid("rt_");
    useDemoAuth.setState({ resetTokens: { ...useDemoAuth.getState().resetTokens, [token]: { userId: u.id, expires: Date.now() + 30 * 60_000 } } });
    return { ok: true, info, resetLink: `/reset-password?token=${token}` };
  }, []);

  const resetPassword: AuthApi["resetPassword"] = useCallback(async (token, password) => {
    if (isSupabaseConfigured) {
      const { error } = await getBrowserSupabase()!.auth.updateUser({ password });
      return error ? { ok: false, error: "Havola eskirgan yoki yaroqsiz. Qaytadan soʻrov yuboring." } : { ok: true };
    }
    const s = useDemoAuth.getState();
    const t = token ? s.resetTokens[token] : undefined;
    if (!t || t.expires < Date.now()) return { ok: false, error: "Havola eskirgan yoki yaroqsiz. Qaytadan soʻrov yuboring." };
    const salt = uid();
    const h = await hash(password, salt);
    const rest = { ...s.resetTokens };
    delete rest[token!];
    useDemoAuth.setState({
      users: s.users.map((u) => (u.id === t.userId ? { ...u, salt, hash: h } : u)),
      resetTokens: rest,
      sessionUserId: t.userId,
    });
    return { ok: true };
  }, []);

  const updateProfile: AuthApi["updateProfile"] = useCallback(
    async (d) => {
      if (isSupabaseConfigured) {
        const sb = getBrowserSupabase()!;
        if (!sbUser) return { ok: false, error: "Avval tizimga kiring" };
        const { error } = await sb
          .from("profiles")
          .update({ first_name: d.firstName, last_name: d.lastName, phone: d.phone, updated_at: new Date().toISOString() })
          .eq("id", sbUser.id);
        if (error) return { ok: false, error: error.message };
        setSbUser({ ...sbUser, ...d });
        return { ok: true };
      }
      const s = useDemoAuth.getState();
      useDemoAuth.setState({ users: s.users.map((u) => (u.id === s.sessionUserId ? { ...u, ...d } : u)) });
      return { ok: true };
    },
    [sbUser],
  );

  const changePassword: AuthApi["changePassword"] = useCallback(
    async (current, next) => {
      if (isSupabaseConfigured) {
        if (!sbUser) return { ok: false, error: "Avval tizimga kiring" };
        const sb = getBrowserSupabase()!;
        const check = await sb.auth.signInWithPassword({ email: sbUser.email, password: current });
        if (check.error) return { ok: false, error: "Joriy parol notoʻgʻri" };
        const { error } = await sb.auth.updateUser({ password: next });
        return error ? { ok: false, error: error.message } : { ok: true };
      }
      const s = useDemoAuth.getState();
      const u = s.users.find((x) => x.id === s.sessionUserId);
      if (!u || (await hash(current, u.salt)) !== u.hash) return { ok: false, error: "Joriy parol notoʻgʻri" };
      const salt = uid();
      const h = await hash(next, salt);
      useDemoAuth.setState({ users: s.users.map((x) => (x.id === u.id ? { ...x, salt, hash: h } : x)) });
      return { ok: true };
    },
    [sbUser],
  );

  const [demoReady, setDemoReady] = useState(false);
  useEffect(() => setDemoReady(true), []);

  const value: AuthApi = {
    mode: isSupabaseConfigured ? "supabase" : "demo",
    ready: isSupabaseConfigured ? ready : demoReady,
    user: isSupabaseConfigured ? sbUser : demoUser,
    signUp,
    signIn,
    signOut,
    requestPasswordReset,
    resetPassword,
    updateProfile,
    changePassword,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
