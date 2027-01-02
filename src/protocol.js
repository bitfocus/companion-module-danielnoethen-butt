import net from 'node:net'

// Protocol: command.h and command.cpp in the BUTT source
export const Command = {
	StartStreaming: 1,
	StopStreaming: 2,
	StartRecording: 3,
	StopRecording: 4,
	GetStatus: 5,
	SplitRecording: 6,
	UpdateSongName: 8,
	SetStreamSignalThreshold: 9,
	SetStreamSilenceThreshold: 10,
	SetRecordSignalThreshold: 11,
	SetRecordSilenceThreshold: 12,
}

const TIMEOUT = 3000
const EXTENDED = 0x80000000
// Version 3 added a listener count in front of the texts
const TEXTS_OFFSET = { 2: 30, 3: 34 }

/** @param {number | string} [parameter] */
export function encodeCommand(command, parameter) {
	let data = Buffer.alloc(0)
	if (typeof parameter === 'string') data = Buffer.from(`${parameter}\0`)
	if (typeof parameter === 'number') {
		data = Buffer.alloc(4)
		data.writeUInt32LE(parameter)
	}
	const header = Buffer.alloc(16)
	header.writeUInt32LE(command, 0)
	header.writeUInt32LE(data.length, 4)
	return Buffer.concat([header, data])
}

/** @param {Buffer} data */
export function parseStatus(data) {
	const flags = data.readUInt32LE(0)
	const status = {
		connected: (flags & 0x01) !== 0,
		connecting: (flags & 0x02) !== 0,
		recording: (flags & 0x04) !== 0,
		signalDetected: (flags & 0x08) !== 0,
		silenceDetected: (flags & 0x10) !== 0,
	}
	if (!(flags & EXTENDED)) return status

	Object.assign(status, {
		volumeLeft: data.readInt16LE(6) / 10,
		volumeRight: data.readInt16LE(8) / 10,
		streamSeconds: data.readUInt32LE(10),
		streamKByte: data.readUInt32LE(14),
		recordSeconds: data.readUInt32LE(18),
		recordKByte: data.readUInt32LE(22),
	})
	const songStart = TEXTS_OFFSET[data.readUInt16LE(4)]
	if (songStart) {
		const pathStart = songStart + data.readUInt16LE(26)
		const pathEnd = pathStart + data.readUInt16LE(28)
		// Both texts end with a zero byte
		status.song = data.toString('utf8', songStart, pathStart - 1)
		status.recPath = data.toString('utf8', pathStart, pathEnd - 1)
	}
	return status
}

/** BUTT closes the connection after each command, so this resolves with everything it sent until then */
export function exchange({ host, port, signal }, message) {
	return new Promise((resolve, reject) => {
		const chunks = []
		const socket = new net.Socket({ signal })
		socket.setTimeout(TIMEOUT)
		socket.on('timeout', () => socket.destroy(new Error('BUTT does not answer')))
		socket.on('data', (chunk) => chunks.push(chunk))
		socket.on('error', reject)
		socket.on('close', () => resolve(Buffer.concat(chunks)))
		socket.connect(port, host, () => socket.write(message))
	})
}
