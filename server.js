const WebSocket = require('ws');
const server = new WebSocket.Server({ port: process.env.PORT || 8080 });

let target = null;
let monitor = null;

console.log('🔥 DILZX Signaling Server starting...');

server.on('connection', (ws) => {
    console.log('✅ New client connected');
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            console.log('📩 Received:', data.type, 'from', data.role || 'unknown');
            
            if (data.type === 'register') {
                if (data.role === 'target') {
                    target = ws;
                    console.log('🎯 Target registered!');
                } else if (data.role === 'monitor') {
                    monitor = ws;
                    console.log('📱 Monitor registered!');
                }
            }
            
            // Relay pesan antar client
            if (ws === target && monitor) {
                monitor.send(message);
                console.log('🔄 Relay target → monitor');
            } else if (ws === monitor && target) {
                target.send(message);
                console.log('🔄 Relay monitor → target');
            }
        } catch (e) {
            console.log('❌ Error:', e.message);
        }
    });
    
    ws.on('close', () => {
        if (ws === target) {
            target = null;
            console.log('❌ Target disconnected');
        }
        if (ws === monitor) {
            monitor = null;
            console.log('❌ Monitor disconnected');
        }
    });
});

console.log('✅ Signaling server running on port ' + (process.env.PORT || 8080));
