/**
 * PeerJS Node.js Example
 *
 * This example demonstrates how to use PeerJS in a Node.js environment.
 * It requires node-datachannel to be installed:
 *
 *   npm install node-datachannel
 *
 * Run this example:
 *   node examples/node-example.js
 */

const { Peer } = require("peerjs");

// Create a peer with a specific ID
// Note: In Node.js, you must provide an absolute host (not "/")
const peer = new Peer("node-peer-" + Math.random().toString(36).substr(2, 9), {
	host: "0.peerjs.com",
	port: 443,
	path: "/",
	secure: true,
	debug: 3, // Enable all logs
});

peer.on("open", (id) => {
	console.log("✓ Peer opened with ID:", id);
	console.log("✓ Node.js peer is ready!");
	console.log("\nYou can connect to this peer from a browser or another Node.js peer.");
	console.log("Use peer.connect('" + id + "') to connect.\n");
});

peer.on("connection", (conn) => {
	console.log("✓ Incoming connection from:", conn.peer);

	conn.on("open", () => {
		console.log("✓ Connection opened with:", conn.peer);

		// Send a welcome message
		conn.send("Hello from Node.js!");
		console.log("→ Sent: Hello from Node.js!");
	});

	conn.on("data", (data) => {
		console.log("← Received:", data);

		// Echo the data back
		conn.send("Echo: " + data);
		console.log("→ Sent echo response");
	});

	conn.on("close", () => {
		console.log("✗ Connection closed with:", conn.peer);
	});

	conn.on("error", (err) => {
		console.error("✗ Connection error:", err);
	});
});

peer.on("disconnected", () => {
	console.log("✗ Peer disconnected from server");
});

peer.on("close", () => {
	console.log("✗ Peer closed");
});

peer.on("error", (err) => {
	console.error("✗ Peer error:", err);
});

// Example: Connect to another peer (uncomment and replace with actual peer ID)
// setTimeout(() => {
//   const conn = peer.connect('other-peer-id');
//   conn.on('open', () => {
//     conn.send('Hello from Node.js peer!');
//   });
//   conn.on('data', (data) => {
//     console.log('Received:', data);
//   });
// }, 2000);

// Keep the process running
process.on("SIGINT", () => {
	console.log("\nClosing peer...");
	peer.destroy();
	process.exit(0);
});
