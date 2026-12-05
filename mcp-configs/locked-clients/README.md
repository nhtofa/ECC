# Install the local MCP clients

Copy this directory's `package.json` and `package-lock.json` to a directory owned
by your user, outside the projects your agent opens. Run `npm ci --ignore-scripts`
in that directory using a maintained Node.js 24 LTS release. Add its absolute
`node_modules/.bin` directory to the front of the PATH used to start your MCP
client, or set each server's command to the absolute installed executable. On
Windows, use the generated command shims. Launch the agent from that environment.
Refreshing a client requires reviewing and reinstalling an updated lockfile.

The GitHub entry in the Codex template uses GitHub's official hosted MCP server
and starts disabled. To use it, provide a minimally scoped GitHub token through
the `GITHUB_MCP_TOKEN` environment variable and set `enabled = true` in your
private Codex configuration. The local MCP commands use the checked-in
dependency lock. Browser tooling may also require its documented browser or
extension setup.

ECC's health hook defers stdio server startup and reconnection to the MCP client.
HTTP reachability checks use user-scoped configuration or an explicitly supplied
absolute `ECC_MCP_CONFIG_PATH`. They send no configured authentication headers.
Cached health failures contain a status category. The hook removes legacy error
text from the cache when it next processes it.
