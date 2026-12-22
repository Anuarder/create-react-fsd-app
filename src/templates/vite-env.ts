export function generateViteEnv(): string {
  return `/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_RUNTIME_MODE: 'development' | 'production';
  readonly VITE_APP_API_URL: string;
}
`;
}
