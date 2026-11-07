export function getVariables(count) {
	const vars = {
		playing_count: { name: 'Number of clips playing' },
		any_playing: { name: 'Anything playing (Yes/No)' },
		master_volume: { name: 'Master volume' },
	}
	for (let i = 1; i <= count; i++) {
		vars[`button_${i}_name`] = { name: `Button ${i}: name` }
		vars[`button_${i}_state`] = { name: `Button ${i}: state (Playing/Stopped/Empty)` }
		vars[`button_${i}_remaining`] = { name: `Button ${i}: time remaining` }
		vars[`button_${i}_elapsed`] = { name: `Button ${i}: time elapsed` }
		vars[`button_${i}_duration`] = { name: `Button ${i}: duration` }
		vars[`button_${i}_volume`] = { name: `Button ${i}: volume` }
	}
	return vars
}

export function formatTime(sec) {
	if (sec == null || !isFinite(sec)) return ''
	sec = Math.max(0, Math.ceil(sec))
	const m = Math.floor(sec / 60)
	const s = sec % 60
	return `${m}:${String(s).padStart(2, '0')}`
}
