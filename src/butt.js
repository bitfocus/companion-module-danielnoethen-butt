import { InstanceStatus } from '@companion-module/base'
import { Command, encodeCommand, exchange, parseStatus } from './protocol.js'

export class Butt {
	/** Undefined while BUTT can't be reached */
	status
	#target
	#events
	#timer
	#abort = new AbortController()
	#polling = false

	/**
	 * @param {{ host: string, port: number, interval: number }} options
	 * @param {{ onStatus: Function, onChange: Function, onLog: Function }} events
	 */
	constructor({ host, port, interval }, events) {
		this.#events = events
		this.#target = { host, port, signal: this.#abort.signal }
		events.onStatus(InstanceStatus.Connecting)
		this.#timer = setInterval(() => void this.#poll(), interval)
		void this.#poll()
	}

	destroy() {
		clearInterval(this.#timer)
		this.#abort.abort()
	}

	async send(command, parameter) {
		try {
			await exchange(this.#target, encodeCommand(command, parameter))
		} catch (err) {
			if (!this.#abort.signal.aborted) this.#events.onLog('error', `Command failed: ${err.message}`)
		}
	}

	toggleStreaming() {
		const active = this.status?.connected || this.status?.connecting
		return this.send(active ? Command.StopStreaming : Command.StartStreaming)
	}

	toggleRecording() {
		return this.send(this.status?.recording ? Command.StopRecording : Command.StartRecording)
	}

	async #poll() {
		if (this.#polling) return
		this.#polling = true
		try {
			const answer = await exchange(this.#target, encodeCommand(Command.GetStatus))
			if (this.#abort.signal.aborted) return
			// BUTT hangs up without an answer when its status was requested less than a second ago
			if (!answer.length) return
			this.status = parseStatus(answer)
			this.#events.onStatus(InstanceStatus.Ok)
			this.#events.onChange()
		} catch (err) {
			if (this.#abort.signal.aborted) return
			this.status = undefined
			this.#events.onStatus(InstanceStatus.ConnectionFailure, err.message)
			this.#events.onChange()
		} finally {
			this.#polling = false
		}
	}
}
