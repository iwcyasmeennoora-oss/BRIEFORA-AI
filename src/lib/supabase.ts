import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]+|['"]+$/g, '').trim();
}

interface ParsedSupabaseConfig {
  url: string | null;
  anonKey: string | null;
  configError: string | null;
}

const SUPABASE_SUBPATH_RE =
  /\/(?:rest|auth|storage|functions|graphql|realtime)(?:\/v\d+)?(?:\/.*)?$/i;

function resolveSupabaseConfig(): ParsedSupabaseConfig {
  const rawUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
  const rawKey = cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

  if (!rawUrl || !rawKey) {
    return {
      url: null,
      anonKey: null,
      configError:
        'Supabase public configuration (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) is not configured.',
    };
  }

  // Catch swapped environment variables
  if (
    /^(?:eyJ|sb_publishable_|sb_secret_)/i.test(rawUrl) ||
    /^https?:\/\//i.test(rawKey)
  ) {
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY appear to be swapped. Set VITE_SUPABASE_URL to https://<project-ref>.supabase.co and VITE_SUPABASE_ANON_KEY to your publishable anon key.',
    };
  }

  // Never permit a secret/service_role key in the browser client
  if (/^sb_secret_/i.test(rawKey)) {
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_ANON_KEY is set to a secret key. Replace it with your public anon/publishable key.',
    };
  }

  const candidateUrl =
    !/^[a-z][a-z0-9+.-]*:\/\//i.test(rawUrl) &&
    /^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(rawUrl)
      ? `https://${rawUrl}`
      : rawUrl;

  let parsed: URL;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_URL is not a valid URL. Expected format: https://<project-ref>.supabase.co',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_URL must use https:// (or http:// for local development).',
    };
  }

  // Prevent accidentally pointing Supabase client at the preview host or AI Studio
  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const targetHost = parsed.hostname.toLowerCase();
  if (
    targetHost === 'aistudio.google.com' ||
    (currentHost &&
      currentHost !== 'localhost' &&
      currentHost !== '127.0.0.1' &&
      targetHost === currentHost)
  ) {
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_URL points to the app preview host instead of your Supabase Project URL (https://<project-ref>.supabase.co).',
    };
  }

  // If the Supabase Dashboard URL was pasted, map it cleanly to the Project API URL
  if (targetHost === 'supabase.com' || targetHost === 'app.supabase.com') {
    const projectMatch = parsed.pathname.match(/\/(?:dashboard\/)?project\/([a-z0-9]+)/i);
    if (projectMatch?.[1]) {
      return {
        url: `https://${projectMatch[1].toLowerCase()}.supabase.co`,
        anonKey: rawKey,
        configError: null,
      };
    }
    return {
      url: null,
      anonKey: null,
      configError:
        'VITE_SUPABASE_URL appears to be a Supabase Dashboard link. Use your Project API URL (https://<project-ref>.supabase.co) from Project Settings → Data API.',
    };
  }

  // Cloud Supabase projects must always use the bare origin without /rest/v1, /auth/v1, etc.
  // Passing /rest/v1/ causes supabase-js to request /rest/v1/auth/v1/signup -> PostgREST PGRST125 ("Invalid path specified in request URL").
  if (targetHost.endsWith('.supabase.co') || targetHost.endsWith('.supabase.in')) {
    return {
      url: parsed.origin,
      anonKey: rawKey,
      configError: null,
    };
  }

  // For custom domains or self-hosted instances, strip any accidental Supabase service path suffix
  const cleanPathname = parsed.pathname
    .replace(SUPABASE_SUBPATH_RE, '')
    .replace(/\/+$/, '');

  return {
    url: `${parsed.origin}${cleanPathname}`,
    anonKey: rawKey,
    configError: null,
  };
}

const resolvedConfig = resolveSupabaseConfig();

export const isSupabaseConfigured = Boolean(
  resolvedConfig.url && resolvedConfig.anonKey && !resolvedConfig.configError
);

export const supabaseConfigError = resolvedConfig.configError;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(resolvedConfig.url!, resolvedConfig.anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
