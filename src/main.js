import { InstanceBase, InstanceStatus } from '@companion-module/base'
import WebSocket from 'ws'
import { getActions } from './actions.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { getVariables, formatTime } from './variables.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class VogBeastInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
		this.state = { buttons: [], rows: 0, cols: 0, masterDb: 0, anyPlaying: false, playingCount: 0 }
		this.ws = null
		this.reconnectTimer = null
		this.definedCount = -1
	}

	async init(config) {
		this.config = config
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.defineForCount(0)
		this.definePresets()
		this.connect()
	}

	getConfigFields() {
		return [
			{
				type: 'static-text',
				id: 'info',
				width: 12,
				label: 'Information',
				value:
					'Connects to the VOG Beast app. The host and port are shown in VOG Beast → Settings → Bitfocus Companion.',
			},
			{ type: 'textinput', id: 'host', label: 'Host', width: 8, default: '127.0.0.1' },
			{ type: 'number', id: 'port', label: 'Port', width: 4, default: 9830, min: 1, max: 65535 },
		]
	}

	async configUpdated(config) {
		this.config = config
		this.definedCount = -1
		this.presetKey = null
		this.defineForCount(this.state.buttons.length)
		this.definePresets()
		this.connect()
	}

	async destroy() {
		this.closeSocket()
	}

	// ---- connection ------------------------------------------------------

	closeSocket() {
		clearTimeout(this.reconnectTimer)
		this.reconnectTimer = null
		if (this.ws) {
			this.ws.removeAllListeners()
			this.ws.on('error', () => {})
			try {
				this.ws.terminate()
			} catch (e) {
				// ignore
			}
			this.ws = null
		}
	}

	connect() {
		this.closeSocket()
		const host = (this.config.host || '').trim()
		const port = Number(this.config.port) || 9830
		if (!host) {
			this.updateStatus(InstanceStatus.BadConfig, 'Host not set')
			return
		}
		this.updateStatus(InstanceStatus.Connecting)
		let ws
		try {
			ws = new WebSocket(`ws://${host}:${port}`, { handshakeTimeout: 4000 })
		} catch (e) {
			// e.g. a host containing a space is not a valid URL
			this.updateStatus(InstanceStatus.BadConfig, `Invalid host: ${e.message}`)
			return
		}
		this.ws = ws

		ws.on('open', () => {
			this.updateStatus(InstanceStatus.Ok)
			this.log('info', `Connected to VOG Beast at ${host}:${port}`)
		})
		ws.on('message', (data) => {
			let msg
			try {
				msg = JSON.parse(data.toString())
			} catch (e) {
				return
			}
			if (msg && typeof msg.state === 'object' && msg.state) this.applyState(msg.state)
		})
		ws.on('close', () => {
			this.updateStatus(InstanceStatus.Disconnected)
			this.scheduleReconnect()
		})
		ws.on('error', (err) => {
			this.log('debug', `WebSocket error: ${err.message}`)
			this.updateStatus(InstanceStatus.ConnectionFailure, err.message)
		})
	}

	scheduleReconnect() {
		if (this.reconnectTimer) return
		this.reconnectTimer = setTimeout(() => {
			this.reconnectTimer = null
			this.connect()
		}, 5000)
	}

	send(command, params = {}) {
		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			this.log('warn', `Not connected — "${command}" not sent`)
			return
		}
		this.ws.send(JSON.stringify({ command, ...params }))
	}

	// ---- state -----------------------------------------------------------

	applyState(state) {
		// Ignore anything that isn't a list of button objects rather than crash on it.
		const buttons = Array.isArray(state.buttons)
			? state.buttons.filter((b) => b && typeof b === 'object')
			: this.state.buttons
		this.state = { ...this.state, ...state, buttons }
		this.defineForCount(this.state.buttons.length)
		this.definePresets()
		this.updateVariables()
		this.checkFeedbacks('playing', 'previewing', 'looping', 'loaded', 'button_style', 'any_playing')
	}

	/** Variables depend on the grid size, so redefine when it changes. */
	defineForCount(n) {
		if (n === this.definedCount) return
		this.definedCount = n
		this.setVariableDefinitions(getVariables(n))
	}

	/** One preset per loaded clip, named after it — rebuilt when clips are loaded, cleared or renamed. */
	definePresets() {
		const clips = this.state.buttons.filter((b) => b.loaded).map((b) => ({ index: b.index, name: b.name }))
		const key = JSON.stringify(clips)
		if (key === this.presetKey) return
		this.presetKey = key
		const { structure, presets } = getPresets(this, clips)
		this.setPresetDefinitions(structure, presets)
	}

	buttonState(n) {
		return this.state.buttons[Number(n) - 1]
	}

	updateVariables() {
		const s = this.state
		const values = {
			playing_count: s.playingCount ?? 0,
			any_playing: s.anyPlaying ? 'Yes' : 'No',
			master_volume: formatDb(s.masterDb),
		}
		for (const b of s.buttons) {
			const i = b.index
			values[`button_${i}_name`] = b.name || ''
			values[`button_${i}_state`] = !b.loaded ? 'Empty' : b.playing ? 'Playing' : 'Stopped'
			values[`button_${i}_remaining`] = b.loaded ? formatTime(b.loop && b.playing ? b.positionSec : b.remainingSec) : ''
			values[`button_${i}_elapsed`] = b.playing ? formatTime(b.positionSec) : '0:00'
			values[`button_${i}_duration`] = b.loaded ? formatTime(b.durationSec) : ''
			values[`button_${i}_volume`] = formatDb(b.volumeDb)
		}
		this.setVariableValues(values)
	}
}

function formatDb(db) {
	if (db == null) return ''
	if (db <= -60) return '-inf dB'
	return `${db > 0 ? '+' : ''}${Number(db).toFixed(1)} dB`
}
