import next from "eslint-config-next";

const config = [
  ...next,
  {
    rules: {
      // Pictures here are pre-sized WebP files made by scripts/images.mjs, served as they are.
      "@next/next/no-img-element": "off",
      // Copy is written with plain apostrophes.
      "react/no-unescaped-entities": "off",
    },
  },
  { ignores: [".next/**", "assets/**", "public/**", ".taste-skill/**", "test-results/**"] },
];

export default config;
