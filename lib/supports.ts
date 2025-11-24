import webRTCAdapter_import from "webrtc-adapter";
import { environment } from "./environment";
import { isWebRTCSupported as isNodeWebRTCSupported } from "./node-adapter";

const webRTCAdapter: typeof webRTCAdapter_import =
	//@ts-ignore
	webRTCAdapter_import.default || webRTCAdapter_import;

export const Supports = new (class {
	readonly isIOS =
		typeof navigator !== "undefined"
			? ["iPad", "iPhone", "iPod"].includes(navigator.platform)
			: false;
	readonly isNode = environment.isNode;
	readonly supportedBrowsers = ["firefox", "chrome", "safari"];

	readonly minFirefoxVersion = 59;
	readonly minChromeVersion = 72;
	readonly minSafariVersion = 605;

	isWebRTCSupported(): boolean {
		if (environment.isNode) {
			return isNodeWebRTCSupported();
		}
		return typeof RTCPeerConnection !== "undefined";
	}

	isBrowserSupported(): boolean {
		// Node.js is supported if node-datachannel is available
		if (environment.isNode) {
			return this.isWebRTCSupported();
		}

		const browser = this.getBrowser();
		const version = this.getVersion();

		const validBrowser = this.supportedBrowsers.includes(browser);

		if (!validBrowser) return false;

		if (browser === "chrome") return version >= this.minChromeVersion;
		if (browser === "firefox") return version >= this.minFirefoxVersion;
		if (browser === "safari")
			return !this.isIOS && version >= this.minSafariVersion;

		return false;
	}

	getBrowser(): string {
		if (environment.isNode) {
			return "node";
		}
		return webRTCAdapter.browserDetails.browser;
	}

	getVersion(): number {
		if (environment.isNode) {
			// Return Node.js version
			const match = process.version.match(/^v(\d+)/);
			return match ? parseInt(match[1], 10) : 0;
		}
		return webRTCAdapter.browserDetails.version || 0;
	}

	isUnifiedPlanSupported(): boolean {
		// Node.js with node-datachannel supports unified plan
		if (environment.isNode) {
			return true;
		}

		const browser = this.getBrowser();
		const version = webRTCAdapter.browserDetails.version || 0;

		if (browser === "chrome" && version < this.minChromeVersion) return false;
		if (browser === "firefox" && version >= this.minFirefoxVersion) return true;
		if (
			!window.RTCRtpTransceiver ||
			!("currentDirection" in RTCRtpTransceiver.prototype)
		)
			return false;

		let tempPc: RTCPeerConnection;
		let supported = false;

		try {
			tempPc = new RTCPeerConnection();
			tempPc.addTransceiver("audio");
			supported = true;
		} catch (e) {
		} finally {
			if (tempPc) {
				tempPc.close();
			}
		}

		return supported;
	}

	toString(): string {
		return `Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isNode:${this.isNode}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`;
	}
})();
