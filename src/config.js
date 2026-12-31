const number = (id, label, value, min, max) => ({ type: 'number', id, label, width: 12, default: value, min, max })

export function getConfigFields() {
	return [
		{
			type: 'static-text',
			id: 'info',
			label: 'Information',
			width: 12,
			value:
				'BUTT must run its command server and listen on all network interfaces (command line argument -A). Version 0.1.34 or later is recommended.',
		},
		{
			type: 'textinput',
			id: 'server_ip',
			label: 'Address of the computer running BUTT',
			width: 12,
			default: '127.0.0.1',
			minLength: 1,
		},
		number('server_port', 'Port (default: 1256)', 1256, 1, 65535),
		number('scrolling_text_max_length', 'Maximum length of the variables ending in "_short"', 9, 1, 100),
		number('timer_interval', 'Status interval (ms)', 1000, 1000, 60000),
	]
}
