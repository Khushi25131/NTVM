# Network Topology Visualizer & Monitor

A full-stack web app that lets you build, visualize, and monitor network topologies in real time.

**Tech stack:** Python · FastAPI · NetworkX · React · D3.js · WebSockets · Tailwind CSS

---

## Features

- **Interactive graph** — drag nodes, pan, and zoom a D3 force-directed topology
- **Add / remove** nodes (host, router, switch) and links with a live sidebar
- **Packet routing simulation** — highlights the shortest path between any two nodes (Dijkstra via NetworkX)
- **Link health monitor** — WebSocket pushes latency & packet-loss stats every 3 s
- **Toggle links up/down** — watch the graph and routing adjust in real time
- **Demo topology** pre-loaded on startup (2 routers, 1 switch, 3 hosts)

---

## Quick Start

### 1 — Backend

```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API runs at **http://localhost:8000**  
Interactive docs at **http://localhost:8000/docs**

### 2 — Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**

---

## Project Structure

```
NTVM/
├── backend/
│   ├── main.py        # FastAPI app + WebSocket + REST endpoints
│   ├── topology.py    # TopologyManager (NetworkX graph)
│   ├── models.py      # Node, Router, Switch, Link OOP classes
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        ├── hooks/useWebSocket.js          # WebSocket client with auto-reconnect
        └── components/
            ├── TopologyGraph.jsx          # D3.js force-directed visualization
            ├── Controls.jsx               # Add node/link, routing controls
            └── StatusPanel.jsx            # Live health dashboard
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/topology` | Full graph snapshot |
| POST | `/nodes` | Add a node |
| DELETE | `/nodes/{id}` | Remove a node |
| POST | `/links` | Add a link |
| POST | `/links/toggle` | Toggle link up/down |
| POST | `/route` | Shortest path between two nodes |
| WS | `/ws` | Live topology + health updates |

---

## Key Concepts Demonstrated

| Concept | Where |
|---------|-------|
| TCP/IP routing (Dijkstra) | `topology.py` → `shortest_path()` |
| OOP design | `models.py` — Node / Router / Switch / Link |
| WebSocket live updates | `main.py` + `useWebSocket.js` |
| Stateless REST API | FastAPI (cloud-scalable) |
| Graph algorithms | NetworkX |
| Data visualization | D3.js force simulation |
