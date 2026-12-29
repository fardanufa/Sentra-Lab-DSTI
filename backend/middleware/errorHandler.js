const STATUS_MESSAGES = {
  400: 'Request tidak valid',
  401: 'Autentikasi diperlukan',
  403: 'Akses ditolak',
  404: 'Tidak ditemukan',
  409: 'Konflik data',
  413: 'Ukuran payload melebihi batas',
  429: 'Terlalu banyak permintaan',
};

exports.notFound = (req, res) => res.status(404).json({ error: STATUS_MESSAGES[404] });

exports.errorHandler = (err, req, res, next) => {
  const status = err.status || 500;

  if (status >= 500) {
    console.error(`[ERROR] ${err.message}`);
    return res.status(500).json({ error: 'Kesalahan server' });
  }

  const isBodyParserError =
    err.type === 'entity.parse.failed' || err.type === 'entity.too.large';

  const message = !isBodyParserError && err.expose && err.message
    ? err.message
    : STATUS_MESSAGES[status] || STATUS_MESSAGES[400];

  return res.status(status).json({ error: message });
};
