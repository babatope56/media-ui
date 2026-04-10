const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function setupProxy(app) {
  app.use(
    '/proxy/audio-check',
    createProxyMiddleware({
      target: 'http://localhost:8080',
      changeOrigin: true,
      pathRewrite: {
        '^/proxy/audio-check': '/api/media/analyze',
      },
    })
  );

  app.use(
    '/proxy/audio-compare',
    createProxyMiddleware({
      target: 'http://localhost:8080',
      changeOrigin: true,
      pathRewrite: {
        '^/proxy/audio-compare': '/api/media/analyze/compare',
      },
    })
  );
};
