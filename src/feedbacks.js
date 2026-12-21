import { combineRgb } from '@companion-module/base'
import { BUTTON } from './actions.js'

function hexToRgb(hex) {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
	if (!m) return null
	const n = parseInt(m[1], 16)
	return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function getFeedbacks(self) {
	const b = (fb) => self.buttonState(fb.options.button)
	return {
		button_style: {
			type: 'advanced',
			name: 'Button colour from app',
			description: 'Mirrors the button colour set in VOG Beast',
			affectedProperties: ['bgcolor', 'color'],
			options: [BUTTON],
			callback: (fb) => {
				const s = b(fb)
				const rgb = s && s.loaded ? hexToRgb(s.color) : null
				if (!rgb) return {}
				const lum = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255
				return {
					bgcolor: combineRgb(rgb.r, rgb.g, rgb.b),
					color: lum > 0.6 ? combineRgb(0, 0, 0) : combineRgb(255, 255, 255),
				}
			},
		},
		playing: {
			type: 'boolean',
			name: 'Button is playing',
			defaultStyle: { bgcolor: combineRgb(0, 170, 0), color: combineRgb(255, 255, 255) },
			options: [BUTTON],
			callback: (fb) => !!b(fb)?.playing,
		},
		previewing: {
			type: 'boolean',
			name: 'Button is previewing',
			defaultStyle: { bgcolor: combineRgb(40, 140, 230), color: combineRgb(255, 255, 255) },
			options: [BUTTON],
			callback: (fb) => !!b(fb)?.previewing,
		},
		looping: {
			type: 'boolean',
			name: 'Button loop is on',
			defaultStyle: { color: combineRgb(255, 210, 0) },
			options: [BUTTON],
			callback: (fb) => !!b(fb)?.loop,
		},
		loaded: {
			type: 'boolean',
			name: 'Button has a clip loaded',
			defaultStyle: { bgcolor: combineRgb(60, 60, 60) },
			options: [BUTTON],
			callback: (fb) => !!b(fb)?.loaded,
		},
		any_playing: {
			type: 'boolean',
			name: 'Anything is playing',
			defaultStyle: { bgcolor: combineRgb(200, 0, 0), color: combineRgb(255, 255, 255) },
			options: [],
			callback: () => !!self.state.anyPlaying,
		},
	}
}
