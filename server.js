import express from 'express';
import multer from 'multer';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import ffmpegPath from 'ffmpeg-static';

const app = express();
const upload = multer({ dest: 'uploads/' });
app.use(express.static('public'));

app.post('/strip', upload.single('video'), (req, res) => {
  const inPath = req.file.path;
  const orig = req.file.originalname;
  const ext = path.extname(orig) || '.mp4';
  const outDir = 'outputs';
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, path.basename(inPath) + '_clean' + ext);

  const args = ['-y','-i', inPath, '-map','0','-map_metadata','-1','-map_chapters','-1','-c','copy', outPath];
  const ff = spawn(ffmpegPath, args);

  ff.stderr.on('data', d => process.stdout.write(d));
  ff.on('close', code => {
    fs.unlink(inPath, () => {});
    if (code === 0) {
      const downloadName = path.basename(orig, ext) + '_clean' + ext;
      res.download(outPath, downloadName, () => fs.unlink(outPath, () => {}));
    } else {
      res.status(500).json({ error: 'Falha no FFmpeg' });
      fs.unlink(outPath, () => {});
    }
  });
});

app.listen(3000, () => console.log('✓ Rodando em http://localhost:3000'));
