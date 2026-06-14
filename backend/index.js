import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { createHelia } from 'helia';
import { unixfs } from '@helia/unixfs';

const app = express();
app.use(cors());

const storage = multer.memoryStorage(); // keep file in RAM buffer
const upload = multer({ storage });

// Initialize Helia (local IPFS node) once at startup
let fs; // helia unixfs instance
(async () => {
  const helia = await createHelia();
  fs = unixfs(helia);
  console.log('Helia IPFS node started');
})();

app.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });

    const fileBuffer = req.file.buffer;

    // Add file bytes to IPFS
    const cid = await fs.addBytes(fileBuffer);

    console.log('File added with CID:', cid.toString());
    res.json({ cid: cid.toString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload failed' });
  }
});

const basePort = Number(process.env.PORT || 5000);
let currentPort = basePort;

function startServer(portToTry) {
  const server = app.listen(portToTry, () => {
    console.log(`Backend running on http://localhost:${portToTry}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${portToTry} is in use, trying port ${portToTry + 1}...`);
      startServer(portToTry + 1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

startServer(currentPort);