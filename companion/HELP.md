# BUTT

Controls [BUTT](https://danielnoethen.de/butt/) (broadcast using this tool).

## Configuration

BUTT must run its command server and listen on all network interfaces. Start it with the command line argument `-A`. This isn't needed if BUTT runs on the same computer as Companion.

- **Address** and **Port**: the computer running BUTT. The port is 1256 by default.
- **Maximum length**: how many characters the variables ending in `_short` show at a time. Longer texts scroll.
- **Status interval**: how often the status is read.

## Actions

- Start, stop or toggle streaming
- Start, stop, toggle or split recording
- Set the signal and silence thresholds for streaming and recording (BUTT 0.1.33 or later)
- Update song name

## Feedbacks

- Streaming connecting and connected
- Recording
- Signal transition and presence
- Error: BUTT can't be reached

## Variables

These need BUTT 0.1.34 or later:

- Song name
- Recording directory and file name
- Duration and size of the stream and recording
- Volume left and right
