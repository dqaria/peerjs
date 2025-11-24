/**
 * Node.js WebRTC adapter using node-datachannel
 * Provides browser-compatible WebRTC APIs for Node.js environments
 */

import { environment } from "./environment";
import logger from "./logger";

let nodeDatachannelPolyfill: any = null;
let polyfillLoaded = false;
let polyfillError: Error | null = null;

/**
 * Lazily load node-datachannel polyfill
 */
function loadNodeDatachannelPolyfill(): any {
	if (polyfillLoaded) {
		if (polyfillError) {
			throw polyfillError;
		}
		return nodeDatachannelPolyfill;
	}

	polyfillLoaded = true;

	try {
		// Dynamically import node-datachannel/polyfill
		// This will only work in Node.js environment and if the package is installed
		nodeDatachannelPolyfill = require("node-datachannel/polyfill");
		logger.log("node-datachannel polyfill loaded successfully");
		return nodeDatachannelPolyfill;
	} catch (error) {
		polyfillError = new Error(
			"node-datachannel is required for Node.js support. " +
				"Please install it with: npm install node-datachannel\n" +
				"Original error: " +
				(error as Error).message,
		);
		throw polyfillError;
	}
}

/**
 * Get RTCPeerConnection for current environment
 */
export function getRTCPeerConnection(): typeof RTCPeerConnection {
	if (environment.isBrowser) {
		return RTCPeerConnection;
	}

	if (environment.isNode) {
		const polyfill = loadNodeDatachannelPolyfill();
		return polyfill.RTCPeerConnection;
	}

	throw new Error("Unsupported environment for WebRTC");
}

/**
 * Get RTCSessionDescription for current environment
 */
export function getRTCSessionDescription(): typeof RTCSessionDescription {
	if (environment.isBrowser) {
		return RTCSessionDescription;
	}

	if (environment.isNode) {
		const polyfill = loadNodeDatachannelPolyfill();
		return polyfill.RTCSessionDescription;
	}

	throw new Error("Unsupported environment for WebRTC");
}

/**
 * Get RTCIceCandidate for current environment
 */
export function getRTCIceCandidate(): typeof RTCIceCandidate {
	if (environment.isBrowser) {
		return RTCIceCandidate;
	}

	if (environment.isNode) {
		const polyfill = loadNodeDatachannelPolyfill();
		return polyfill.RTCIceCandidate;
	}

	throw new Error("Unsupported environment for WebRTC");
}

/**
 * Check if WebRTC is supported in current environment
 */
export function isWebRTCSupported(): boolean {
	if (environment.isBrowser) {
		return typeof RTCPeerConnection !== "undefined";
	}

	if (environment.isNode) {
		try {
			loadNodeDatachannelPolyfill();
			return true;
		} catch (error) {
			logger.warn(
				"WebRTC not supported in Node.js: node-datachannel not installed",
			);
			return false;
		}
	}

	return false;
}

/**
 * Initialize WebRTC polyfill for Node.js
 * This function can be called explicitly to check if node-datachannel is available
 */
export function initializeNodePolyfill(): boolean {
	if (!environment.isNode) {
		return true; // Not needed in browser
	}

	try {
		loadNodeDatachannelPolyfill();
		return true;
	} catch (error) {
		logger.error("Failed to initialize Node.js WebRTC polyfill:", error);
		return false;
	}
}
