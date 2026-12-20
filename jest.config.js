const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

/** @type {import("jest").Config} */
const customJestConfig = {
  testEnvironment: "node",
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  // n2words ships pure ESM; let SWC transform it like app code.
  transformIgnorePatterns: ["/node_modules/(?!(n2words)/)"],
};

// next/jest appends its pnpm-flavoured node_modules ignore defaults,
// which would keep n2words untransformed. Drop them, keep ours.
module.exports = async () => {
  const config = await createJestConfig(customJestConfig)();
  if (Array.isArray(config.transformIgnorePatterns)) {
    config.transformIgnorePatterns = config.transformIgnorePatterns.filter(
      (pattern) => !pattern.includes(".pnpm"),
    );
  }
  return config;
};
