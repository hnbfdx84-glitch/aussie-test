import fs from 'fs'
import path from 'path'
import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'
import reportExcelDir from './vite/reportExcelDir.js'

// entities 7 的源码用 .js 后缀引用旁边的 .ts。Vite 2 顺着 source map 编译这些源码时找不到 .js 文件。
function entitiesSourceResolver() {
	return {
		name: 'entities-source-resolver',
		enforce: 'pre',
		resolveId(source, importer) {
			if (!importer || !source.endsWith('.js')) return null
			const from = importer.split('?')[0]
			if (!from.replace(/\\/g, '/').includes('/entities/src/')) return null
			const target = path.resolve(path.dirname(from), source.slice(0, -3) + '.ts')
			if (fs.existsSync(target)) return target
			return null
		},
	}
}

// entities 7 的 sourcemap 指向 src/*.ts，而源码里的 import 写成 .js。
// Vite 2 会跟着 map 去编译这些 ts，从而报 decode-codepoint.js 找不到。
function entitiesDistOnly() {
	return {
		name: 'entities-dist-only',
		enforce: 'pre',
		resolveId(source) {
			const [id] = source.split('?')
			const normalized = id.replace(/\\/g, '/')
			if (!normalized.includes('/entities/src/') || !normalized.endsWith('.ts')) {
				return
			}
			let file = id
			if (!fs.existsSync(file)) {
				file = path.resolve(normalized.replace(/^[/\\]+/, ''))
			}
			const distFile = file
				.replace(/([\\/])src\1/, '$1dist$1esm$1')
				.replace(/\.ts$/, '.js')
			if (fs.existsSync(distFile)) {
				return distFile
			}
		},
		transform(code, id) {
			const normalized = id.split('?')[0].replace(/\\/g, '/')
			if (!normalized.includes('/entities/') || !code.includes('sourceMappingURL')) {
				return
			}
			return {
				code: code.replace(/^[ \t]*\/\/[@#][ \t]*sourceMappingURL=.*$/gm, ''),
				map: {mappings: ''}
			}
		}
	}
}

// https://vitejs.dev/config/
const serverurl = "http://localhost:8099";
const purchaseServerUrl = "http://localhost:8086";
// const serverurl = "http://8.218.95.76:8099";

export default defineConfig({
	plugins: [entitiesSourceResolver(), entitiesDistOnly(), reportExcelDir(), vue({
		template: {
			compilerOptions: {
				hoistStatic: false
			}
		}
	})],
	resolve: {
		alias: {
			'@': '/src',
			'@components': '/src/components',
		}
	},
	build: {
		cssCodeSplit: true,
		//构建后是否生成 source map 文件
		sourcemap: false,
		manifest: false,
		// 设置为 false 可以禁用最小化混淆，
		// 或是用来指定使用哪种混淆器
		// boolean | 'terser' | 'esbuild'
		minify: 'terser', //terser 构建后文件体积更小
		//传递给 Terser 的更多 minify 选项。
		terserOptions: {
			//生产环境不要日志，去掉console,debugger
			compress: {
				drop_console: true,
				drop_debugger: true
			}
		},
		//设置为 false 来禁用将构建后的文件写入磁盘
		write: true,
		//默认情况下，若 outDir 在 root 目录下，则 Vite 会在构建时清空该目录。
		emptyOutDir: true,
		//启用/禁用 brotli 压缩大小报告
		// brotliSize: true,
		//chunk 大小警告的限制
		chunkSizeWarningLimit: 500,

		rollupOptions: {
			output: {
				// entryFileNames: `js/[name].[hash].js`,
				// chunkFileNames: `js/[name].[hash].js`,
				manualChunks(id) {
					if (id.includes('node_modules')) {
						return 'vendor'
					}
				}
			}
		}
	},
	server: {
		port: 8084,
		host: '0.0.0.0',
		watch: {
			// 源文件会被 Excel 占用。监听这些文件会在 Windows 上抛出 EBUSY 并退出开发服务。
			ignored: ['**/data/report-excel/**'],
		},
		proxy: {
			'/api/admin': {
				target: serverurl,
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/api\/admin/, '')
			},
			'/admin/api': {
				target: serverurl,
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/admin/, '')
			},
			'/purchase/api': {
				target: purchaseServerUrl,
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/purchase/, '')
			},
			'/erp/api': {
				target: serverurl,
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/erp/, '')
			},
			'/amazon/api': {
				target: serverurl,
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/amazon/, '')
			},
			'/amazonadv/api': serverurl,
			'/ws': {
				target: serverurl,
				changeOrigin: true,
				ws: true // 启用 WebSocket 代理
			}
		}
	}
})