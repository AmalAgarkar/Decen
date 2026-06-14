# Decen — Decentralized File Storage on IPFS

Upload files directly to IPFS using a local node. No Pinata, no API keys.

---

## Prerequisites

- Node.js v18+
- npm

---

## Installation

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## Running

Open two terminals:

**Terminal 1 — Backend**
```bash
cd backend
node index.js
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm start
```

App opens at `http://localhost:3000`

---

## Usage

1. Drag & drop a file or click to browse
2. Click **Upload to IPFS**
3. Copy the CID or open via a gateway link

---

## Accessing Files

```
https://ipfs.io/ipfs/<YOUR_CID>
https://cloudflare-ipfs.com/ipfs/<YOUR_CID>
https://dweb.link/ipfs/<YOUR_CID>
```

> Gateway links may take a minute to resolve.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot use import statement` | Ensure `"type": "module"` is in `backend/package.json` |
| Upload fails | Make sure backend is running before starting frontend |
| CID not loading | Wait a minute and try a different gateway |

---

## Note

Files are only available while your backend is running. For permanent storage use **web3.storage** or **Filebase**.
