/**
 * Environment detection utilities for determining runtime context (browser vs Node.js)
 */

export interface Environment {
	isBrowser: boolean;
	isNode: boolean;
}

/**
 * Detect if code is running in a browser environment
 */
function detectBrowser(): boolean {
	return (
		typeof window !== "undefined" &&
		typeof window.document !== "undefined" &&
		typeof navigator !== "undefined"
	);
}

/**
 * Detect if code is running in Node.js environment
 */
function detectNode(): boolean {
	return (
		typeof process !== "undefined" &&
		process.versions != null &&
		process.versions.node != null
	);
}

/**
 * Current runtime environment
 */
export const environment: Environment = {
	isBrowser: detectBrowser(),
	isNode: detectNode(),
};

/**
 * Get global object appropriate for the current environment
 */
export function getGlobalObject(): any {
	if (environment.isBrowser) {
		return window;
	}
	if (environment.isNode) {
		return global;
	}
	// Fallback for other environments
	return globalThis;
}
