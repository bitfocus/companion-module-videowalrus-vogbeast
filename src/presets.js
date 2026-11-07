import { combineRgb } from '@companion-module/base'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

/**
 * `clips`: [{ index, name }] for buttons that have a WAV loaded.
 * Returns { structure, presets } for setPresetDefinitions().
 */
export function getPresets(self, clips) {
	const v = (id) => `$(${self.label}:${id})`
	const presets = {}
	const sections = {
		clips: { id: 'clips', name: 'Clips', description: 'One button per loaded clip, named after it', definitions: [] },
		preview: {
			id: 'preview',
			name: 'Preview',
			description: 'Audition a clip on the preview output only',
			definitions: [],
		},
		loop: { id: 'loop', name: 'Loop', definitions: [] },
		transport: { id: 'transport', name: 'Transport', definitions: [] },
		master: { id: 'master', name: 'Master volume', definitions: [] },
	}
	const add = (section, id, preset) => {
		presets[id] = preset
		sections[section].definitions.push(id)
	}

	for (const { index: i, name } of clips) {
		const label = `${i} · ${name || 'Untitled'}`
		add('clips', `button_${i}`, {
			type: 'simple',
			name: label,
			style: {
				text: `${v(`button_${i}_name`)}\\n${v(`button_${i}_remaining`)}`,
				size: 'auto',
				color: WHITE,
				bgcolor: BLACK,
			},
			steps: [{ down: [{ actionId: 'trigger', options: { button: i } }], up: [] }],
			feedbacks: [
				{ feedbackId: 'button_style', options: { button: i } },
				{ feedbackId: 'playing', options: { button: i }, style: { bgcolor: combineRgb(0, 170, 0), color: WHITE } },
			],
		})
		add('preview', `preview_${i}`, {
			type: 'simple',
			name: `Preview ${label}`,
			style: { text: `CUE\\n${v(`button_${i}_name`)}`, size: 'auto', color: WHITE, bgcolor: combineRgb(10, 40, 70) },
			steps: [{ down: [{ actionId: 'preview', options: { button: i } }], up: [] }],
			feedbacks: [
				{
					feedbackId: 'previewing',
					options: { button: i },
					style: { bgcolor: combineRgb(40, 140, 230), color: WHITE },
				},
			],
		})
		add('loop', `loop_${i}`, {
			type: 'simple',
			name: `Loop ${label}`,
			style: {
				text: `LOOP\\n${v(`button_${i}_name`)}`,
				size: 'auto',
				color: combineRgb(150, 150, 150),
				bgcolor: BLACK,
			},
			steps: [{ down: [{ actionId: 'set_loop', options: { button: i, mode: 'toggle' } }], up: [] }],
			feedbacks: [{ feedbackId: 'looping', options: { button: i }, style: { color: combineRgb(255, 210, 0) } }],
		})
	}

	add('transport', 'stop_all', {
		type: 'simple',
		name: 'Stop all',
		style: { text: 'STOP\\nALL', size: '18', color: WHITE, bgcolor: combineRgb(120, 0, 0) },
		steps: [{ down: [{ actionId: 'stop_all', options: {} }], up: [] }],
		feedbacks: [{ feedbackId: 'any_playing', options: {}, style: { bgcolor: combineRgb(220, 0, 0), color: WHITE } }],
	})
	add('transport', 'fade_all', {
		type: 'simple',
		name: 'Fade all',
		style: { text: 'FADE\\nALL', size: '18', color: WHITE, bgcolor: combineRgb(60, 60, 60) },
		steps: [{ down: [{ actionId: 'fade_all', options: { seconds: 0 } }], up: [] }],
		feedbacks: [{ feedbackId: 'any_playing', options: {}, style: { bgcolor: combineRgb(180, 90, 0), color: WHITE } }],
	})
	add('transport', 'playing_count', {
		type: 'simple',
		name: 'Playing count',
		style: { text: `PLAYING\\n${v('playing_count')}`, size: '14', color: WHITE, bgcolor: BLACK },
		steps: [{ down: [], up: [] }],
		feedbacks: [{ feedbackId: 'any_playing', options: {}, style: { bgcolor: combineRgb(0, 120, 0), color: WHITE } }],
	})
	for (const [id, label, db] of [
		['master_up', 'MASTER\\n+1 dB', 1],
		['master_down', 'MASTER\\n−1 dB', -1],
	]) {
		add('master', id, {
			type: 'simple',
			name: label.replace('\\n', ' '),
			style: { text: label, size: '14', color: WHITE, bgcolor: combineRgb(30, 30, 30) },
			steps: [{ down: [{ actionId: 'adjust_master', options: { db } }], up: [] }],
			feedbacks: [],
		})
	}
	add('master', 'master_level', {
		type: 'simple',
		name: 'Master level',
		style: { text: `MASTER\\n${v('master_volume')}`, size: '14', color: WHITE, bgcolor: BLACK },
		steps: [{ down: [{ actionId: 'set_master', options: { db: 0 } }], up: [] }],
		feedbacks: [],
	})

	const structure = Object.values(sections).filter((s) => s.definitions.length > 0)
	return { structure, presets }
}
