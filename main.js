const fs = require('fs');
const http = require('http');
const https = require('https');

const urls = process.argv.slice(2);

if (urls.length === 0) {
  console.error('Error: No URLs provided');   // see note below on exact text
  process.exit(1);
}

urls.forEach((url) => {
  let hostname;
  try {
    hostname = new URL(url).hostname;
  } catch (e) {
    console.error(`Invalid URL: ${url}`);
    return;
  }

  const protocol = url.startsWith('https') ? https : http;
  const options = { method: 'GET', headers: { 'User-Agent': 'Mozilla/5.0' } };

  protocol.get(url, options, (res) => {
    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    res.on('end', () => {
      fs.writeFile(hostname, data, (err) => {
        if (err) {
          console.error(`Error writing ${hostname}: ${err}`);
        } else {
          console.log(`Saved ${url} to ${hostname}`);
        }
      });
    });
  }).on('error', (err) => {
    console.error(`Error downloading ${url}: ${err}`);
  });
});