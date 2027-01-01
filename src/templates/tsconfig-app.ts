export function generateTsConfigApp(): string {
  return `{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023", "DOM"],
    "module": "ESNext",
    "types": ["vitest/globals"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,

    /* Paths */
    "paths": {
      "~/*": ["./src/*"],
      "~app": ["./src/app"],
      "~app/*": ["./src/app/*"],
      "~shared": ["./src/shared"],
      "~shared/*": ["./src/shared/*"],
      "~entities": ["./src/entities"],
      "~entities/*": ["./src/entities/*"],
      "~features": ["./src/features"],
      "~features/*": ["./src/features/*"],
      "~modules": ["./src/modules"],
      "~modules/*": ["./src/modules/*"],
      "~pages": ["./src/pages"],
      "~pages/*": ["./src/pages/*"]
    }
  },
  "include": ["src/**/*"]
}
`;
}
