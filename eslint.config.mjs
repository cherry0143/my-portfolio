import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    // Readiness and WebGL detection intentionally synchronize external browser
    // state into React after mount.
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // React Three Fiber mutates Three.js objects imperatively inside useFrame.
    files: ["src/components/three/**/*.tsx"],
    rules: {
      "react-hooks/immutability": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
