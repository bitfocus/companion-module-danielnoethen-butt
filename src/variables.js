export const VARIABLES = {
	stream_song_name: { name: 'Active song name being streamed' },
	stream_song_name_short: { name: 'Short scrolling active song name being streamed' },
	stream_duration: { name: 'Duration of the active stream (seconds)' },
	stream_duration_hhmmss: { name: 'Duration of the active stream (hh:mm:ss)' },
	stream_data_sent: { name: 'Total amount of data sent for the active stream' },
	recording_file_path: { name: 'Absolute path for the recording directory' },
	recording_file_path_short: { name: 'Short scrolling absolute path for the recording directory' },
	recording_file_name: { name: 'Active file name being recorded to' },
	recording_file_name_short: { name: 'Short scrolling active file name being recorded to' },
	recording_duration: { name: 'Duration of the active recording (seconds)' },
	recording_duration_hhmmss: { name: 'Duration of the active recording (hh:mm:ss)' },
	recording_data_saved: { name: 'Total amount of data saved for the active recording' },
	volume_left: { name: 'Volume level in decibels (left)' },
	volume_right: { name: 'Volume level in decibels (right)' },
}

/** Longer texts scroll by one character per tick */
function shorten(text = '', maxLength, tick) {
	if (text.length <= maxLength) return text
	const start = tick % text.length
	return text.substring(start, start + maxLength)
}

function formatDuration(seconds = 0) {
	return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
		.map((part) => String(part).padStart(2, '0'))
		.join(':')
}

function formatSize(kiloBytes = 0) {
	const units = ['K', 'M', 'G', 'T']
	let unit = 0
	while (kiloBytes >= 1024) {
		kiloBytes /= 1024
		unit++
	}
	return `${kiloBytes.toFixed(unit ? 2 : 0)}${units[unit]}`
}

export function getVariableValues(status = {}, maxLength, tick) {
	const path = status.recPath ?? ''
	const nameStart = path.lastIndexOf('/') + 1
	const directory = path.slice(0, Math.max(0, nameStart - 1))
	const fileName = path.slice(nameStart)
	return {
		stream_song_name: status.song,
		stream_song_name_short: shorten(status.song, maxLength, tick),
		stream_duration: status.streamSeconds,
		stream_duration_hhmmss: formatDuration(status.streamSeconds),
		stream_data_sent: formatSize(status.streamKByte),
		recording_file_path: directory,
		recording_file_path_short: shorten(directory, maxLength, tick),
		recording_file_name: fileName,
		recording_file_name_short: shorten(fileName, maxLength, tick),
		recording_duration: status.recordSeconds,
		recording_duration_hhmmss: formatDuration(status.recordSeconds),
		recording_data_saved: formatSize(status.recordKByte),
		volume_left: status.volumeLeft,
		volume_right: status.volumeRight,
	}
}
