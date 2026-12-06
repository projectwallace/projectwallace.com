import mdsvexConfig from './mdsvex.config.ts'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import adapter from '@sveltejs/adapter-netlify'
import { mdsvex } from 'mdsvex'
import { preprocessMeltUI } from '@melt-ui/pp'
import { sveltekit } from '@sveltejs/kit/vite'
import { enhancedImages } from '@sveltejs/enhanced-img'
import { Features } from 'lightningcss'
import { enhancedImgDefaults } from './scripts/vite-plugin-enhanced-img-defaults.ts'

const config = {
	plugins: [
		// Blog column renders images at ~704px max; 2x of that is the largest variant worth encoding
		mdsvex(mdsvexConfig),
		enhancedImgDefaults({ max_width: 1408, effort: 2 }),
		enhancedImages(),
		sveltekit({
			extensions: ['.svelte', '.svx', ...mdsvexConfig.extensions],
			// Consult https://github.com/sveltejs/svelte-preprocess
			// for more information about preprocessors
			preprocess: [vitePreprocess(), preprocessMeltUI({ svelteConfigPath: false })],

			adapter: adapter({
				// We don't generate enough traffic to keep edge workers ready, so disable edge to avoid cold-starts
				// Also cannot run on edge because stylelint requires NodeJS-specific APIs
				edge: false,

				// We split the bundles to not impact other routes with Stylelint's slow start
				split: true
			}),
			csp: {
				directives: {
					'script-src': [
						// sha256 of the inline theme script in src/app.html; byte-exact, so update it when that script changes
						"'sha256-k63eBbwJn/tMVK+f9LYykMdLiiGAg9SImEADRfPkjwE='",
						'counterscale.bartveneman.workers.dev',
						'self'
					],
					'connect-src': ['self', 'counterscale.bartveneman.workers.dev'],
					'style-src': ['self', 'unsafe-inline', 'blob:'],
					'worker-src': ['self', 'blob:'],
					'default-src': ['self']
				}
			}
		})
	],
	css: {
		transformer: 'lightningcss',
		lightningcss: {
			targets: {
				chrome: 123 << 16,
				edge: 123 << 16,
				firefox: 120 << 16,
				safari: (17 << 16) | (5 << 8)
			},
			exclude: Features.LightDark | Features.Nesting
		}
	},
	build: { assetsInlineLimit: 0 },
	server: { fs: { allow: ['..'] } }
}

export default config
