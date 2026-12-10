# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

## SKU and product variants integration

The product frontend now follows the backend product shape: each product owns a `variants` array, and each variant contains a unique SKU, an `attributes` object, a price, and a stock quantity.

### Updated areas

- `src/features/products/types/product.type.ts`: product and variant contracts plus price/stock helpers.
- `src/features/products/schemas/product.schema.ts`: variant validation, duplicate SKU checks, and duplicate attribute-combination checks.
- `src/features/products/api/product.api.ts`: sends `variants` as JSON in multipart FormData and keeps image uploads under the `images` field.
- `src/features/products/components/ProductModal.tsx`: dynamic variant editor for create and edit, including SKU, attributes, price, and stock.
- `src/features/products/components/ProductTable.tsx`: displays SKU count, price range, and summed stock.
- Store product cards/catalog/category listings: derive stock and minimum price from variants.
- Product detail page: lets the shopper select a variant and uses that variant's SKU, price, and stock for the displayed purchase controls.

### Backend behavior to be aware of

- At least one variant is required when creating a product.
- SKUs must be unique across products; attribute combinations and SKUs must also be unique within a product.
- Updating without new images retains the existing gallery. Selecting replacement images uploads a new gallery and replaces the existing one.
- The current product detail page still uses the existing “bag / checkout coming soon” interaction; this integration does not add cart persistence or checkout APIs.

### Run locally

```bash
npm install
npm run dev
```

Before deployment, run `npm run build` and test create/edit/delete in the admin area plus variant selection on the public product detail page against the matching backend.
