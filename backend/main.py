import asyncio
import json
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from topology import TopologyManager


# ── Shared state ─────────────────────────────────────────────────────────────

topology = TopologyManager()
connected_clients: list[WebSocket] = []


async def broadcast(data: dict):
    dead = []
    for ws in connected_clients:
        try:
            await ws.send_json(data)
        except Exception:
            dead.append(ws)
    for ws in dead:
        connected_clients.remove(ws)


# ── App ───────────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(health_monitor())
    yield
    task.cancel()


app = FastAPI(title="Network Topology Visualizer", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Pydantic schemas ──────────────────────────────────────────────────────────

class NodeCreate(BaseModel):
    id: str
    label: str
    node_type: str   # host | router | switch
    ip: Optional[str] = None


class LinkCreate(BaseModel):
    source: str
    target: str
    bandwidth: int = 100
    latency: int = 1


class RouteQuery(BaseModel):
    source: str
    target: str


# ── REST endpoints ────────────────────────────────────────────────────────────

@app.get("/topology")
def get_topology():
    return topology.snapshot()


@app.post("/nodes", status_code=201)
async def add_node(body: NodeCreate):
    if body.id in topology.nodes:
        raise HTTPException(400, "Node ID already exists")
    node = topology.add_node(body.id, body.label, body.node_type, body.ip)
    await broadcast({"event": "topology_update", "data": topology.snapshot()})
    return node.to_dict()


@app.delete("/nodes/{node_id}")
async def delete_node(node_id: str):
    if not topology.remove_node(node_id):
        raise HTTPException(404, "Node not found")
    await broadcast({"event": "topology_update", "data": topology.snapshot()})
    return {"ok": True}


@app.post("/links", status_code=201)
async def add_link(body: LinkCreate):
    for nid in (body.source, body.target):
        if nid not in topology.nodes:
            raise HTTPException(404, f"Node '{nid}' not found")
    link = topology.add_link(body.source, body.target, body.bandwidth, body.latency)
    await broadcast({"event": "topology_update", "data": topology.snapshot()})
    return link.to_dict()


@app.post("/links/toggle")
async def toggle_link(body: LinkCreate):
    link = topology.toggle_link(body.source, body.target)
    if not link:
        raise HTTPException(404, "Link not found")
    await broadcast({"event": "topology_update", "data": topology.snapshot()})
    return link.to_dict()


@app.post("/route")
def get_route(body: RouteQuery):
    path = topology.shortest_path(body.source, body.target)
    if not path:
        raise HTTPException(404, "No route found")
    return {"path": path}


# ── WebSocket ─────────────────────────────────────────────────────────────────

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    connected_clients.append(ws)
    await ws.send_json({"event": "topology_update", "data": topology.snapshot()})
    try:
        while True:
            await ws.receive_text()   # keep-alive
    except WebSocketDisconnect:
        connected_clients.remove(ws)


# ── Background health monitor ─────────────────────────────────────────────────

async def health_monitor():
    """Broadcast link-health stats every 3 seconds."""
    import random
    while True:
        await asyncio.sleep(3)
        stats = {
            link_id: {
                "packet_loss": round(random.uniform(0, 2), 2) if lnk.status.value == "up" else 100,
                "latency_ms": lnk.latency + round(random.uniform(-0.5, 2), 2) if lnk.status.value == "up" else None,
            }
            for link_id, lnk in topology.links.items()
        }
        await broadcast({"event": "health_update", "data": stats})
