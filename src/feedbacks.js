import { combineRgb } from '@companion-module/base'

const BLACK = combineRgb(0, 0, 0)
const YELLOW = combineRgb(255, 255, 0)
const GREEN = combineRgb(0, 255, 0)

export const getStyles = (label) => ({
	streaming_connecting_status: { color: BLACK, bgcolor: YELLOW, text: 'Conn...', size: 18 },
	streaming_connected_status: {
		color: BLACK,
		bgcolor: GREEN,
		text: `$(${label}:stream_duration_hhmmss)\\n$(${label}:stream_song_name_short)`,
		size: 18,
		alignment: 'left:center',
	},
	recording_status: {
		color: BLACK,
		bgcolor: GREEN,
		text: `$(${label}:recording_duration_hhmmss)\\n$(${label}:recording_data_saved)`,
		size: 18,
	},
	signal_transition_status: { color: BLACK, bgcolor: YELLOW },
	signal_presence_status: { color: BLACK, bgcolor: GREEN },
	error_status: {
		color: BLACK,
		bgcolor: combineRgb(255, 0, 0),
		text: 'ERR',
		size: 'auto',
		alignment: 'center:center',
	},
})

export function getFeedbacks(instance) {
	const styles = getStyles(instance.label)
	const feedback = (id, name, isActive) => ({
		type: 'boolean',
		name,
		defaultStyle: styles[id],
		options: [],
		callback: () => isActive(instance.device?.status),
	})

	return Object.fromEntries(
		[
			['streaming_connecting_status', 'Streaming connecting status', (status) => !!status?.connecting],
			['streaming_connected_status', 'Streaming connected status', (status) => !!status?.connected],
			['recording_status', 'Recording status', (status) => !!status?.recording],
			[
				'signal_transition_status',
				'Signal transition status',
				(status) => !status?.signalDetected && !status?.silenceDetected,
			],
			['signal_presence_status', 'Signal presence status', (status) => !!status?.signalDetected],
			['error_status', 'Error status', (status) => !status],
		].map(([id, ...rest]) => [id, feedback(id, ...rest)]),
	)
}
