import { useState, useEffect, useCallback } from 'react';

export const useWebSocket = (url) => {
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        let ws = new WebSocket(url);
        
        ws.onopen = () => setIsConnected(true);
        ws.onclose = () => setIsConnected(false);
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setMessages(prev => [data, ...prev]);
        };
        
        return () => {
            if (ws) ws.close();
        };
    }, [url]);

    const clearMessages = useCallback(() => setMessages([]), []);

    return { messages, isConnected, clearMessages };
};
