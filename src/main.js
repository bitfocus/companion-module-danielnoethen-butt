import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { Butt } from './butt.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class ButtInstance extends InstanceBase {
	/** @type {Butt | undefined} */
	device
	#maxLength
	#tick = 0

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setVariableDefinitions(VARIABLES)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.setFeedbackDefinitions(getFeedbacks(this))
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)

		this.#tick = 0
		this.#maxLength = config.scrolling_text_max_length || 9
		this.device = new Butt(
			{
				host: config.server_ip || '127.0.0.1',
				port: config.server_port || 1256,
				interval: config.timer_interval || 1000,
			},
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onChange: () => this.#update(),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#update() {
		this.setVariableValues(getVariableValues(this.device.status, this.#maxLength, this.#tick++))
		this.checkAllFeedbacks()
	}
}
