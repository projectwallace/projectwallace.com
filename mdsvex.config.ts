import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-clike'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-scss'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-bash'
import 'prism-svelte' // extends markup/css/javascript, must load after them
import { type MdsvexOptions } from 'mdsvex'
import { anchors } from '@mdsvex/plugin-anchors'

const LANGUAGE_ALIASES: Record<string, string> = {
	sh: 'bash',
	jsonc: 'json'
}

function escapeHtml(code: string) {
	return code.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function highlighter(code: string, { lang }: { lang: string }) {
	const language = LANGUAGE_ALIASES[lang] ?? lang
	const grammar = language ? Prism.languages[language] : undefined
	const html = language && grammar ? Prism.highlight(code, grammar, language) : escapeHtml(code)
	const className = `language-${language || 'none'}`

	return `<pre class="${className}"><code class="${className}">${html}</code></pre>`
}

const config: MdsvexOptions = {
	extensions: ['.md', '.svx'],
	smart_punctuation: { dashes: true },
	highlight: highlighter,
	heading_ids: true,
	plugins: [anchors({ position: 'wrap' })]
}

export default config
