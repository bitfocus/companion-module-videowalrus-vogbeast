export const BUTTON = { type: 'number', id: 'button', label: 'Button number', default: 1, min: 1, max: 256 }

export function getActions(self) {
	const btn = (action) => Number(action.options.button)
	return {
		trigger: {
			name: 'Trigger button (as if pressed in the app)',
			description: 'Follows the button’s own setting — fade, stop or restart when pressed again',
			options: [BUTTON],
			callback: (a) => self.send('trigger', { button: btn(a) }),
		},
		play: {
			name: 'Play from start',
			options: [BUTTON],
			callback: (a) => self.send('play', { button: btn(a) }),
		},
		stop: {
			name: 'Stop button',
			options: [BUTTON],
			callback: (a) => self.send('stop', { button: btn(a) }),
		},
		fade: {
			name: 'Fade out button',
			description: 'Uses the fade time set in the app',
			options: [BUTTON],
			callback: (a) => self.send('fade', { button: btn(a) }),
		},
		preview: {
			name: 'Preview button (local preview output)',
			options: [BUTTON],
			callback: (a) => self.send('preview', { button: btn(a) }),
		},
		stop_all: {
			name: 'Stop all',
			options: [],
			callback: () => self.send('stopAll'),
		},
		fade_all: {
			name: 'Fade out all',
			options: [
				{
					type: 'number',
					id: 'seconds',
					label: 'Fade time in seconds (0 = app setting)',
					default: 0,
					min: 0,
					max: 30,
					step: 0.1,
				},
			],
			callback: (a) => self.send('fadeAll', { seconds: Number(a.options.seconds) || 0 }),
		},
		set_loop: {
			name: 'Set loop',
			options: [
				BUTTON,
				{
					type: 'dropdown',
					id: 'mode',
					label: 'Loop',
					default: 'toggle',
					choices: [
						{ id: 'toggle', label: 'Toggle' },
						{ id: 'on', label: 'On' },
						{ id: 'off', label: 'Off' },
					],
				},
			],
			callback: (a) => {
				const m = a.options.mode
				self.send('setLoop', { button: btn(a), ...(m === 'toggle' ? {} : { value: m === 'on' }) })
			},
		},
		set_volume: {
			name: 'Set button volume',
			options: [
				BUTTON,
				{ type: 'number', id: 'db', label: 'Volume (dB, -60 to +12)', default: 0, min: -60, max: 12, step: 0.5 },
			],
			callback: (a) => self.send('setVolume', { button: btn(a), db: Number(a.options.db) }),
		},
		adjust_volume: {
			name: 'Adjust button volume',
			options: [BUTTON, { type: 'number', id: 'db', label: 'Change (dB)', default: 1, min: -60, max: 60, step: 0.5 }],
			callback: (a) => self.send('adjustVolume', { button: btn(a), db: Number(a.options.db) }),
		},
		set_master: {
			name: 'Set master volume',
			options: [
				{ type: 'number', id: 'db', label: 'Volume (dB, -60 to +12)', default: 0, min: -60, max: 12, step: 0.5 },
			],
			callback: (a) => self.send('setMasterVolume', { db: Number(a.options.db) }),
		},
		adjust_master: {
			name: 'Adjust master volume',
			options: [{ type: 'number', id: 'db', label: 'Change (dB)', default: 1, min: -60, max: 60, step: 0.5 }],
			callback: (a) => self.send('adjustMasterVolume', { db: Number(a.options.db) }),
		},
	}
}
