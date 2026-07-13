import { useEffect, useRef, useState } from "react";

export function useWebSocket(url) {
  const [topology, setTopology] = useState({ nodes: [], links: [] });
  const [health, setHealth] = useState({});
  const wsRef = useRef(null);

  useEffect(() => {
    const connect = () => {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.event === "topology_update") setTopology(msg.data);
        if (msg.event === "health_update") setHealth(msg.data);
      };

      ws.onclose = () => setTimeout(connect, 2000); // auto-reconnect
    };

    connect();
    return () => wsRef.current?.close();
  }, [url]);

  return { topology, health };
}
