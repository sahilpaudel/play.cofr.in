/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ADSENSE_SLOT_TOP?: string;
  readonly VITE_ADSENSE_SLOT_BOTTOM?: string;
  readonly VITE_ADSENSE_SLOT_LEFT?: string;
  readonly VITE_ADSENSE_SLOT_RIGHT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
