/// <reference types="vitest/config" />

import {randomBytes} from 'node:crypto';

import preactVite from '@preact/preset-vite';
import {defineConfig} from 'vite';

// https://vitejs.dev/config/
export default defineConfig(({mode}) => {
	const cspNonce =
		mode !== 'production' ? randomBytes(16).toString('hex') : undefined;

	return {
		html: {
			cspNonce,
		},
		plugins: [preactVite()],
		server: {
			headers: getServerHeaders({cspNonce}),
		},
		test: {
			environment: 'happy-dom',
			setupFiles: ['tests/setup-tests.ts'],
			// mocking `console.error` in the test to intentionally check for errors
			// still causes console spam -_-
			disableConsoleIntercept: true,
		},
	};
});

function getServerHeaders({cspNonce}: {cspNonce: string | undefined}) {
	// Keep this in sync with /public/_headers
	return {
		'X-Powered-By': 'Picnic',
		'X-Content-Type-Options': 'nosniff',
		'X-Frame-Options': 'deny',
		// 'Strict-Transport-Security': 'max-age=31536000', // irrelevant during dev
		'Cross-Origin-Embedder-Policy': 'require-corp',
		'Cross-Origin-Opener-Policy': 'same-origin',
		'Cross-Origin-Resource-Policy': 'same-origin',
		'Permissions-Policy':
			'accelerometer=(),bluetooth=(),camera=(),display-capture=(),geolocation=(),gyroscope=(),hid=(),magnetometer=(),microphone=(),midi=(),otp-credentials=(),payment=(),publickey-credentials-create=(),publickey-credentials-get=(),serial=(),usb=(),xr-spatial-tracking=()',

		'Content-Security-Policy': [
			"default-src 'self'",

			[
				'script-src',
				"'self'",
				cspNonce != null ? `'nonce-${cspNonce}'` : '',
			].join(' '),
			[
				'style-src',
				"'self'",
				cspNonce != null ? `'nonce-${cspNonce}'` : '',
			].join(' '),

			"img-src 'self' https://cdn.discordapp.com/widget-avatars/",
			"connect-src 'self' https://discord.com/api/guilds/947898290735833128/widget.json",
			"frame-src 'none'",

			"frame-ancestors 'none'",
			"base-uri 'none'",
			"manifest-src 'none'",
			"media-src 'none'",
			"object-src 'none'",
			"worker-src 'none'",
			"require-trusted-types-for 'script'",
		].join(';'),

		'Connection-Allowlist':
			'(response-origin "https://discord.com/api/guilds/*" "https://discord.gg/*" "https://cdn.discordapp.com/widget-avatars/*"); redirects=allow',
	};
}
