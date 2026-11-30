/// <reference types="astro/client" />

// astro.config.mjs의 vite.define으로 빌드 때 주입되는 값(화면 아래 버전·커밋 해시 표시용).
declare const __APP_VERSION__: string;
declare const __COMMIT_HASH__: string;
