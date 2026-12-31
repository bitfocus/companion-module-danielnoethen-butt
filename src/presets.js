import { combineRgb } from '@companion-module/base'
import { getStyles } from './feedbacks.js'

export function getPresets(label) {
	const styles = getStyles(label)
	const preset = (name, text, down, feedbackIds) => ({
		type: 'simple',
		name,
		style: { text, size: 18, color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
		steps: [{ down, up: [] }],
		feedbacks: feedbackIds.map((feedbackId) => ({ feedbackId, options: {}, style: styles[feedbackId] })),
	})
	// Thresholds of 0 stop BUTT from starting or stopping by itself. Delays are relative to the action before.
	const toggle = (kind) => [
		{ actionId: `set_${kind}_signal_threshold`, options: { threshold: 0 } },
		{ actionId: `set_${kind}_silence_threshold`, options: { threshold: 0 }, delay: 500 },
		{ actionId: `toggle_${kind}`, options: {}, delay: 1000 },
	]

	const presets = {
		toggle_streaming: preset('Toggle streaming', 'Stream Radio', toggle('streaming'), [
			'streaming_connecting_status',
			'streaming_connected_status',
		]),
		toggle_recording: preset('Toggle recording', 'Record Radio', toggle('recording'), ['recording_status']),
		signal: preset(
			'Signal presence',
			'Radio Signal',
			[],
			['signal_transition_status', 'signal_presence_status', 'error_status'],
		),
	}
	return { structure: [{ id: 'commands', name: 'Commands', definitions: Object.keys(presets) }], presets }
}
