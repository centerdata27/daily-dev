# Note AI

A private chalkboard for notes: pick a keyword, lock it with a 6-digit PIN or a pattern, and write notes or draw on a board. The PIN/pattern is hashed with SHA-256 in the browser before anything is saved, workspaces can self-delete after a set time, and an AI assistant can finish or expand a note on request.

- **Stack:** single-file HTML/CSS/JavaScript; storage and the AI assistant use the Claude artifact runtime (`window.claude`), so it's fully functional only as a Claude artifact.
- **Built with:** designed and directed by me, built with Claude.
