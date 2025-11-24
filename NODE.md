# PeerJS Node.js Support

PeerJS now supports Node.js environments, allowing you to create peer-to-peer connections between Node.js applications and browsers, or between Node.js applications themselves.

## Requirements

- Node.js >= 14
- `node-datachannel` package (required for Node.js WebRTC support)

## Installation

```bash
npm install peerjs node-datachannel
```

## Quick Start

### Basic Node.js Peer

```javascript
import { Peer } from "peerjs";

const peer = new Peer("my-node-peer", {
	host: "0.peerjs.com", // Must use absolute host in Node.js
	port: 443,
	secure: true,
	debug: 3, // Optional: enable logging
});

peer.on("open", (id) => {
	console.log("Peer ID:", id);
});

peer.on("connection", (conn) => {
	conn.on("data", (data) => {
		console.log("Received:", data);
	});

	conn.on("open", () => {
		conn.send("Hello from Node.js!");
	});
});
```

### Connecting from Node.js to Browser

```javascript
import { Peer } from "peerjs";

const peer = new Peer();

peer.on("open", (id) => {
	// Connect to a browser peer
	const conn = peer.connect("browser-peer-id");

	conn.on("open", () => {
		conn.send({ message: "Hello from Node.js!" });
	});

	conn.on("data", (data) => {
		console.log("Browser sent:", data);
	});
});
```

## Important Differences from Browser Usage

### 1. Host Configuration

In Node.js, you **cannot** use relative paths for the host:

```javascript
// ❌ NOT ALLOWED in Node.js
const peer = new Peer({
	host: "/", // This will throw an error
});

// ✅ CORRECT - use absolute host
const peer = new Peer({
	host: "0.peerjs.com",
	port: 443,
	secure: true,
});
```

### 2. Media Streams

Media streams (audio/video) require additional setup in Node.js and are not automatically supported like in browsers. Currently, PeerJS Node.js support focuses on **data channels**.

### 3. Installation Check

If you try to use PeerJS in Node.js without `node-datachannel` installed, you'll get a helpful error message:

```
node-datachannel is required for Node.js support.
Please install it with: npm install node-datachannel
```

## Architecture

PeerJS automatically detects the runtime environment and uses the appropriate WebRTC implementation:

- **Browser**: Uses the native WebRTC APIs (`RTCPeerConnection`, etc.)
- **Node.js**: Uses `node-datachannel` as a polyfill for WebRTC APIs

The detection is transparent - you don't need to change your code when running in different environments (except for the host configuration mentioned above).

## Examples

The `examples/` directory contains several Node.js examples:

- `examples/node-example.js` - Basic Node.js peer
- `examples/node-to-browser-example.js` - Node.js peer that communicates with browsers
- `examples/browser-peer.html` - Browser peer for testing

### Running Examples

```bash
# Terminal 1: Run Node.js peer
node examples/node-to-browser-example.js

# Terminal 2: Open browser-peer.html in a browser
# Then connect using the peer ID from Terminal 1
```

## Troubleshooting

### node-datachannel Installation Issues

`node-datachannel` is a native module that requires compilation. If you encounter build errors:

1. Ensure you have build tools installed:
   - **Linux**: `build-essential`, `cmake`
   - **macOS**: Xcode Command Line Tools
   - **Windows**: Visual Studio Build Tools

2. Check the [node-datachannel documentation](https://github.com/murat-dogan/node-datachannel) for platform-specific requirements

### Connection Issues

- **Firewall**: Ensure your firewall allows WebRTC connections
- **NAT/STUN/TURN**: For connections behind NAT, you may need to configure STUN/TURN servers:

```javascript
const peer = new Peer({
	host: "0.peerjs.com",
	port: 443,
	secure: true,
	config: {
		iceServers: [
			{ urls: "stun:stun.l.google.com:19302" },
			{
				urls: "turn:your-turn-server.com:3478",
				username: "username",
				credential: "password",
			},
		],
	},
});
```

## API Compatibility

All data connection APIs work the same in Node.js as in browsers:

- ✅ `peer.connect()`
- ✅ `peer.on('connection')`
- ✅ `conn.send()`
- ✅ `conn.on('data')`
- ✅ All serialization modes (binary, json, raw, etc.)
- ⚠️ `peer.call()` - Media streams require additional setup
- ⚠️ `peer.on('call')` - Media streams require additional setup

## Performance Considerations

- Node.js peers can handle many concurrent connections
- Use appropriate serialization for your data:
  - `serialization: 'binary'` - Best for large data
  - `serialization: 'json'` - Best for JSON objects
  - `serialization: 'raw'` - Best for strings

## Contributing

If you find issues with Node.js support or have suggestions, please open an issue or pull request on the [PeerJS repository](https://github.com/peers/peerjs).

## Related Resources

- [node-datachannel](https://github.com/murat-dogan/node-datachannel)
- [PeerJS Documentation](https://peerjs.com/docs/)
- [WebRTC for Node.js](https://webrtc.org/)
