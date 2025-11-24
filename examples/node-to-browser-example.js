/**
 * PeerJS Node-to-Browser Communication Example
 *
 * This example shows how a Node.js peer can communicate with browser peers.
 * Requirements:
 *   - npm install peerjs node-datachannel
 *
 * Usage:
 *   1. Run this script: node examples/node-to-browser-example.js
 *   2. Open examples/browser-peer.html in a browser
 *   3. Enter the Node peer ID in the browser and connect
 */

const { Peer } = require("peerjs");

console.log("=== PeerJS Node.js to Browser Example ===\n");

// Create a Node.js peer
const nodePeer = new Peer("node-server-" + Date.now(), {
	host: "0.peerjs.com",
	port: 443,
	path: "/",
	secure: true,
	debug: 2, // Show warnings and errors
});

nodePeer.on("open", (id) => {
	console.log("✓ Node peer ready!");
	console.log("✓ Peer ID:", id);
	console.log("\n" + "=".repeat(50));
	console.log("To connect from a browser:");
	console.log("1. Open a browser console");
	console.log("2. Include PeerJS script");
	console.log("3. Run:");
	console.log(`   const peer = new Peer();`);
	console.log(`   peer.on('open', () => {`);
	console.log(`     const conn = peer.connect('${id}');`);
	console.log(`     conn.on('open', () => conn.send('Hello from browser!'));`);
	console.log(`     conn.on('data', (data) => console.log('Received:', data));`);
	console.log(`   });`);
	console.log("=".repeat(50) + "\n");
	console.log("Waiting for connections...\n");
});

nodePeer.on("connection", (conn) => {
	console.log("✓ Browser connected:", conn.peer);

	conn.on("open", () => {
		console.log("✓ Connection ready with:", conn.peer);

		// Send initial message
		conn.send({
			type: "welcome",
			message: "Hello from Node.js!",
			timestamp: new Date().toISOString(),
		});
	});

	conn.on("data", (data) => {
		console.log("← Received from browser:", data);

		// Process different message types
		if (typeof data === "object" && data.type) {
			switch (data.type) {
				case "ping":
					conn.send({ type: "pong", timestamp: new Date().toISOString() });
					console.log("→ Sent pong response");
					break;
				case "request":
					conn.send({
						type: "response",
						data: "Processed: " + data.data,
						timestamp: new Date().toISOString(),
					});
					console.log("→ Sent response");
					break;
				default:
					conn.send({
						type: "echo",
						original: data,
						timestamp: new Date().toISOString(),
					});
			}
		} else {
			// Simple echo
			conn.send("Node.js received: " + data);
		}
	});

	conn.on("close", () => {
		console.log("✗ Browser disconnected:", conn.peer);
	});

	conn.on("error", (err) => {
		console.error("✗ Connection error with", conn.peer, ":", err);
	});
});

nodePeer.on("error", (err) => {
	console.error("✗ Peer error:", err);
	if (err.type === "unavailable-id") {
		console.log("\nTip: The peer ID is already taken. The script will retry with a new ID...");
	} else if (err.type === "network") {
		console.log("\nTip: Check your internet connection and firewall settings.");
	} else if (err.message && err.message.includes("node-datachannel")) {
		console.log(
			"\nError: node-datachannel is not installed.",
		);
		console.log("Please install it with: npm install node-datachannel");
		process.exit(1);
	}
});

// Graceful shutdown
process.on("SIGINT", () => {
	console.log("\n\nShutting down...");
	nodePeer.destroy();
	console.log("✓ Peer closed");
	process.exit(0);
});

console.log("Initializing Node.js peer...");
