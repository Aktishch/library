import tailwindcss from '@tailwindcss/vite'
import nunjucks from '@vituum/vite-plugin-nunjucks'
import { minify } from 'html-minifier-terser'
import { parse } from 'node-html-parser'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { format } from 'prettier'
import { defineConfig, UserConfig } from 'vite'
import checker from 'vite-plugin-checker'
import vituum from 'vituum'

const resolvePath = (dir: string) => {
  return fileURLToPath(new URL(dir, import.meta.url))
}

export default defineConfig(({ mode }) => {
  const isPhp = mode === 'php'

  return {
    server: {
      port: 9000
    },
    resolve: {
      alias: {
        '@scripts': resolvePath('./src/scripts'),
        '@utils': resolvePath('./src/scripts/utils')
      }
    },
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'postcss-fix-public-fonts',
            Once(root) {
              root.walkAtRules('font-face', (atRule) => {
                atRule.walkDecls('src', (decl) => {
                  if (decl.value.includes('/fonts/')) {
                    decl.value = decl.value.replace(/\/fonts\//g, '../fonts/')
                  }
                })
              })
            }
          }
        ]
      }
    },
    plugins: [
      vituum({
        imports: {
          filenamePattern: {
            '+.js': []
          }
        }
      }),
      nunjucks({
        globals: {
          isPhp,
          extension: isPhp ? '.php' : '.html'
        },
        options: {
          trimBlocks: true,
          lstripBlocks: true
        }
      }),
      tailwindcss(),
      checker({
        typescript: true,
        eslint: {
          useFlatConfig: true,
          lintCommand: 'eslint "./src/**/*.{js,ts}"'
        },
        stylelint: {
          lintCommand: 'stylelint "./src/**/*.css"'
        }
      }),
      {
        name: 'vite-prettier-html',
        transformIndexHtml: {
          order: 'post',
          handler: async (html, ctx) => {
            const isDialog = ctx.path.includes('/dialogs/') || ctx.filename.includes('dialogs')

            if (isPhp || isDialog) {
              const root = parse(html)

              if (isDialog) {
                root.querySelectorAll('link, script').forEach((tag) => {
                  return tag.remove()
                })
              }

              html = root.toString()
            }

            if (isPhp) {
              return await minify(html, {
                collapseWhitespace: true,
                removeComments: true,
                minifyJS: true
              })
            } else {
              return await format(html, {
                parser: 'html',
                htmlWhitespaceSensitivity: 'ignore',
                printWidth: 99999,
                wrapAttributes: 'preserve'
              })
            }
          }
        },
        closeBundle() {
          if (!isPhp) return

          const distDir = resolvePath('./dist')

          if (fs.existsSync(distDir)) {
            fs.readdirSync(distDir, { recursive: true })
              .filter((file): file is string => {
                return typeof file === 'string' && file.endsWith('.html')
              })
              .forEach((file) => {
                const htmlPath = path.join(distDir, file)

                fs.renameSync(htmlPath, htmlPath.replace(/\.html$/, '.php'))
              })
          }
        }
      },
      {
        name: 'vite-clean-js-garbage',
        closeBundle() {
          const distJs = resolvePath('./dist/js')

          if (fs.existsSync(distJs)) {
            fs.readdirSync(distJs)
              .filter((file) => {
                return file !== 'application.js' && file !== 'application.js.map'
              })
              .forEach((file) => {
                fs.unlinkSync(path.join(distJs, file))
              })
          }
        }
      }
    ],
    build: {
      cssCodeSplit: false,
      sourcemap: true,
      rollupOptions: {
        output: {
          entryFileNames: 'js/[name].entry.js',
          chunkFileNames: 'js/[name].js',
          manualChunks() {
            return 'application'
          },
          assetFileNames: (asset) => {
            return asset.names?.some((name) => {
              return name.endsWith('.css')
            })
              ? 'css/style[extname]'
              : 'css/[name][extname]'
          }
        }
      }
    }
  } satisfies UserConfig
})
