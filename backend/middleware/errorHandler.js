exports.notFound = (req, res) => res.status(404).json({ error: 'Tidak ditemukan' });

exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status < 500 ? 'Request tidak valid' : 'Kesalahan server' });
};
