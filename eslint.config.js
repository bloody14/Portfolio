import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'dist-ssr/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      '.vite/**',
      'infra/aws/cloudfront-rewrite.js'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      ecmaVersion: 2023,
      globals: {
        ...globals.browser,
        ...globals.node
      },
      parserOptions: {
        projectService: {
          allowDefaultProject: ['eslint.config.js']
        },
        tsconfigRootDir: import.meta.dirname
      }
    },
    plugins: {
      'react-hooks': reactHooks
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/data/drafts*', '**/data/drafts/**'],
              message: 'Draft portfolio files must never be imported into application code.'
            },
            {
              group: ['framer-motion', '@mdx-js/*', 'rehype-raw'],
              message: 'Use motion/react (LazyMotion) and safe React rendering without raw HTML MDX.'
            }
          ]
        }
      ],
      'no-prototype-builtins': 'error',
      'no-restricted-properties': [
        'error',
        {
          object: 'window',
          property: 'open',
          message: 'Use <ExternalLink> with sanitizeExternalUrl() instead of window.open().'
        },
        {
          object: 'globalThis',
          property: 'open',
          message: 'Use <ExternalLink> with sanitizeExternalUrl() instead of globalThis.open().'
        },
        {
          object: 'self',
          property: 'open',
          message: 'Use <ExternalLink> with sanitizeExternalUrl() instead of self.open().'
        },
        {
          object: 'document',
          property: 'write',
          message: 'document.write is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          object: 'document',
          property: 'writeln',
          message: 'document.writeln is banned by SECURITY_ARCHITECTURE.md.'
        }
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'dangerouslySetInnerHTML is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          selector: "MemberExpression[property.name='innerHTML']",
          message: 'innerHTML assignment is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          selector: "MemberExpression[property.name='outerHTML']",
          message: 'outerHTML assignment is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
          message: 'insertAdjacentHTML is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          selector:
            "JSXOpeningElement[name.name='a'] > JSXAttribute[name.name='target'][value.value='_blank']",
          message: 'Use <ExternalLink> instead of raw <a target=_blank>.'
        }
      ]
    }
  },
  {
    files: ['src/components/ui/ExternalLink.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'dangerouslySetInnerHTML is banned by SECURITY_ARCHITECTURE.md.'
        },
        {
          selector: "MemberExpression[property.name='innerHTML']",
          message: 'innerHTML assignment is banned by SECURITY_ARCHITECTURE.md.'
        }
      ]
    }
  },
  {
    files: ['src/os/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@aws-sdk/*', '../backend*', '../../backend*', '**/backend/**'],
              message: 'OS shell modules must never import AWS SDKs or server-side backend modules.'
            },
            {
              group: ['**/apps/*', '**/apps/**', '../apps/*', '../apps/**'],
              message: 'OS shell modules must never import app domain modules directly; use src/os/registry.ts.'
            },
            {
              group: ['**/data/drafts*', '**/data/drafts/**'],
              message: 'Draft portfolio files must never be imported into application code.'
            },
            {
              group: ['framer-motion', '@mdx-js/*', 'rehype-raw'],
              message: 'Use motion/react (LazyMotion) and safe React rendering without raw HTML MDX.'
            }
          ]
        }
      ]
    }
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    ignores: ['src/os/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@aws-sdk/*', '../backend*', '../../backend*', '**/backend/**'],
              message: 'Browser code must never import AWS SDKs or server-side backend modules.'
            },
            {
              group: ['**/data/drafts*', '**/data/drafts/**'],
              message: 'Draft portfolio files must never be imported into application code.'
            },
            {
              group: ['framer-motion', '@mdx-js/*', 'rehype-raw'],
              message: 'Use motion/react (LazyMotion) and safe React rendering without raw HTML MDX.'
            }
          ]
        }
      ]
    }
  }
);
