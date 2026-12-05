'use strict';

/**
 * Host/Origin gating for ECC's loopback HTTP servers (control pane, plan
 * canvas). DNS rebinding can point an attacker-controlled hostname at
 * 127.0.0.1, so every request must present a Host header from this
 * allowlist before the server does any work.
 */

const LOOPBACK_HOSTNAMES = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);

// Extract the hostname portion of an HTTP Host header value, stripping any
// port. Returns null when the header is missing or malformed.
function parseHostHeader(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/);
  if (!match) return null;
  if (match[2] !== undefined) {
    const port = Number(match[2]);
    if (!Number.isInteger(port) || port > 65535) return null;
  }
  return match[1].toLowerCase();
}

function loopbackHost(value) {
  const host = String(value).toLowerCase();
  if (!LOOPBACK_HOSTNAMES.has(host)) throw new Error('Server must bind to a loopback host');
  return host === '[::1]' ? '::1' : host;
}

function buildAllowedHostnames(configuredHost) {
  if (configuredHost) loopbackHost(configuredHost);
  return new Set(LOOPBACK_HOSTNAMES);
}

function isAllowedHostHeader(hostHeader, allowedHostnames) {
  const hostname = parseHostHeader(hostHeader);
  if (!hostname) return false;
  return allowedHostnames.has(hostname);
}

// When browsers send an Origin, require the same scheme, hostname and port
// as the validated Host. Non-browser clients on the loopback interface may omit it.
function isAllowedOrigin(originHeader, allowedHostnames, hostHeader) {
  if (originHeader === undefined || originHeader === null) return true;
  if (typeof originHeader !== 'string' || !isAllowedHostHeader(hostHeader, allowedHostnames)) return false;
  try {
    const expected = new URL(`http://${hostHeader}`);
    return expected.origin === originHeader;
  } catch {
    return false;
  }
}

module.exports = {
  LOOPBACK_HOSTNAMES,
  loopbackHost,
  buildAllowedHostnames,
  isAllowedHostHeader,
  isAllowedOrigin,
  parseHostHeader
};
