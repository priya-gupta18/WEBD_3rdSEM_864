const http = require('http');

const PORT = 3000;

const server = http.createServer((req, res) => {

    // Route 1: Home - Plain Text
    if (req.method === 'GET' && req.url === '/') {

        res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Cache-Control': 'no-cache'
        });

        res.end('Welcome to Node.js HTTP Server!');
    }

    // Route 2: About - HTML Page
    else if (req.method === 'GET' && req.url === '/about') {

        res.writeHead(200, {
            'Content-Type': 'text/html',
            'Cache-Control': 'no-cache',
            'X-Custom-Header': 'My Node Server'
        });

        res.end(`
            <html>
            <head>
                <title>About Page</title>
            </head>
            <body>
                <h1>About Node.js Server</h1>
                <p>This is a simple HTML page.</p>
                <p>Created using http.createServer()</p>
            </body>
            </html>
        `);
    }

    // Route 3: Info - JSON Response
    else if (req.method === 'GET' && req.url === '/info') {

        res.writeHead(200, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        });

        const info = {
            server: 'Node.js HTTP Server',
            port: PORT,
            method: req.method,
            url: req.url,
            status: 200
        };

        res.end(JSON.stringify(info));
    }

    // Route 4: 404 Not Found
    else {

        res.writeHead(404, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        });

        res.end(JSON.stringify({
            error: '404 Not Found',
            message: 'Requested URL does not exist'
        }));
    }

});

// Start Server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});