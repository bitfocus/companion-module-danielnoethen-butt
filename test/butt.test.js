import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Butt } from '../src/butt.js'
import { encodeCommand, parseStatus } from '../src/protocol.js'
import { getVariableValues } from '../src/variables.js'

function status(version, { song = 'Song é', path = '/rec/a.mp3' } = {}) {
	const texts = [song, path].map((text) => Buffer.from(`${text}\0`))
	const header = Buffer.alloc(version === 3 ? 34 : 30)
	header.writeUInt32LE((0x80000000 | 0x05) >>> 0, 0)
	header.writeUInt16LE(version, 4)
	header.writeInt16LE(-123, 6)
	header.writeInt16LE(-45, 8)
	header.writeUInt32LE(3725, 10)
	header.writeUInt32LE(2048, 14)
	header.writeUInt16LE(texts[0].length, 26)
	header.writeUInt16LE(texts[1].length, 28)
	if (version === 3) header.writeInt32LE(7, 30)
	return Buffer.concat([header, ...texts])
}

test('reads the status of old and current versions', () => {
	for (const version of [2, 3]) {
		const parsed = parseStatus(status(version))
		assert.equal(parsed.song, 'Song é')
		assert.equal(parsed.recPath, '/rec/a.mp3')
		assert.equal(parsed.volumeLeft, -12.3)
		assert.deepEqual([parsed.connected, parsed.connecting, parsed.recording], [true, false, true])
	}
	assert.equal(parseStatus(Buffer.from([2, 0, 0, 0])).connecting, true)
	// A later version may move the texts, but the rest is still useful
	assert.equal(parseStatus(status(4)).streamSeconds, 3725)
})

test('encodes texts with a closing zero byte', () => {
	assert.equal(encodeCommand(8, 'é').toString('hex'), '08000000' + '03000000' + '00'.repeat(8) + 'c3a900')
})

test('variables', () => {
	const values = getVariableValues(parseStatus(status(3, { song: 'A long song name' })), 9, 2)
	assert.equal(values.stream_song_name_short, 'long song')
	assert.equal(values.stream_duration_hhmmss, '01:02:05')
	assert.equal(values.stream_data_sent, '2.00M')
	assert.equal(values.recording_file_path, '/rec')
	assert.equal(values.recording_file_name, 'a.mp3')
})

test('an empty answer keeps the last status', async (t) => {
	const answers = [status(3), Buffer.alloc(0), status(3)]
	const server = net.createServer((socket) => {
		socket.on('error', () => {})
		socket.once('data', () => socket.end(answers.shift()))
	})
	await once(server.listen(0, '127.0.0.1'), 'listening')
	const statuses = []
	let changes = 0
	const { promise, resolve } = Promise.withResolvers()
	const butt = new Butt(
		{ host: '127.0.0.1', port: server.address().port, interval: 10 },
		{ onStatus: (s) => statuses.push(s), onChange: () => ++changes === 2 && resolve(), onLog: () => {} },
	)
	t.after(() => server.close())
	await promise
	butt.destroy()
	assert.deepEqual(statuses, ['connecting', 'ok', 'ok'])
})
