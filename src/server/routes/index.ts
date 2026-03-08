import express from 'express';

const router = express.Router();

router.get('/', (_req, res) => {
  res.status(301).redirect('files.html');
});

export { router as indexRouter };
