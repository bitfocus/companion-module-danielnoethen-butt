import { Command } from './protocol.js'

const threshold = { type: 'number', id: 'threshold', label: 'Seconds', default: 0, min: 0, max: 1000 }

export function getActions(instance) {
	const simple = (name, command) => ({ name, options: [], callback: () => instance.device?.send(command) })
	const setThreshold = (name, command) => ({
		name,
		options: [threshold],
		callback: ({ options }) => instance.device?.send(command, Math.trunc(options.threshold)),
	})

	return {
		start_streaming: simple('Start streaming', Command.StartStreaming),
		stop_streaming: simple('Stop streaming', Command.StopStreaming),
		toggle_streaming: {
			name: 'Toggle streaming',
			options: [],
			callback: () => instance.device?.toggleStreaming(),
		},
		start_recording: simple('Start recording', Command.StartRecording),
		stop_recording: simple('Stop recording', Command.StopRecording),
		toggle_recording: {
			name: 'Toggle recording',
			options: [],
			callback: () => instance.device?.toggleRecording(),
		},
		split_recording: simple('Split recording', Command.SplitRecording),
		set_streaming_signal_threshold: setThreshold('Set streaming signal threshold', Command.SetStreamSignalThreshold),
		set_streaming_silence_threshold: setThreshold('Set streaming silence threshold', Command.SetStreamSilenceThreshold),
		set_recording_signal_threshold: setThreshold('Set recording signal threshold', Command.SetRecordSignalThreshold),
		set_recording_silence_threshold: setThreshold('Set recording silence threshold', Command.SetRecordSilenceThreshold),
		update_song_name: {
			name: 'Update song name',
			options: [{ type: 'textinput', id: 'song_name', label: 'Song name', useVariables: true }],
			callback: ({ options }) => instance.device?.send(Command.UpdateSongName, options.song_name),
		},
	}
}
