// CloudFront Function (runtime: cloudfront-js-2.0, event: viewer-request)
// Maps extensionless SSG portfolio routes to their pre-rendered index.html files
// without rewriting missing JS/CSS/image/font/PDF requests to the homepage.

function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (!uri || uri === '/') {
    request.uri = '/index.html';
    return request;
  }

  // Trailing slash -> serve directory index.html
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
    return request;
  }

  // Inspect only the final path segment for a file extension
  var lastSlash = uri.lastIndexOf('/');
  var lastSegment = lastSlash >= 0 ? uri.slice(lastSlash + 1) : uri;
  if (lastSegment.indexOf('.') === -1) {
    request.uri = uri + '/index.html';
  }

  return request;
}
