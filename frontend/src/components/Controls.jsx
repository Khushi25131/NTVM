import { useState } from "react";

const API = "http://localhost:8000";

export default function Controls({ nodes, onRouteResult }) {
  const [nodeForm, setNodeForm] = useState({ id: "", label: "", node_type: "host", ip: "" });
  const [linkForm, setLinkForm] = useState({ source: "", target: "", bandwidth: 100, latency: 1 });
  const [routeForm, setRouteForm] = useState({ source: "", target: "" });
  const [tab, setTab] = useState("node");

  const post = (path, body) =>
    fetch(`${API}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  const handleAddNode = async (e) => {
    e.preventDefault();
    await post("/nodes", { ...nodeForm, ip: nodeForm.ip || undefined });
    setNodeForm({ id: "", label: "", node_type: "host", ip: "" });
  };

  const handleAddLink = async (e) => {
    e.preventDefault();
    await post("/links", linkForm);
    setLinkForm({ source: "", target: "", bandwidth: 100, latency: 1 });
  };

  const handleToggleLink = async () => {
    await post("/links/toggle", linkForm);
  };

  const handleRoute = async (e) => {
    e.preventDefault();
    const res = await post("/route", routeForm);
    if (res.ok) {
      const data = await res.json();
      onRouteResult(data.path);
    } else {
      onRouteResult([]);
      alert("No route found!");
    }
  };

  const handleDeleteNode = async (id) => {
    await fetch(`${API}/nodes/${id}`, { method: "DELETE" });
  };

  const inp = "w-full bg-slate-700 text-slate-100 rounded px-2 py-1 text-sm border border-slate-600 focus:outline-none focus:border-purple-400";
  const btn = "w-full py-1.5 rounded text-sm font-semibold mt-2";

  return (
    <div className="flex flex-col gap-3 text-slate-200">
      {/* Tabs */}
      <div className="flex gap-1">
        {["node", "link", "route", "delete"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-1 rounded text-xs font-bold capitalize ${tab === t ? "bg-purple-600" : "bg-slate-700 hover:bg-slate-600"}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === "node" && (
        <form onSubmit={handleAddNode} className="flex flex-col gap-2">
          <p className="text-xs text-slate-400 font-semibold uppercase">Add Node</p>
          <input className={inp} placeholder="ID (e.g. r3)" value={nodeForm.id}
            onChange={(e) => setNodeForm({ ...nodeForm, id: e.target.value })} required />
          <input className={inp} placeholder="Label" value={nodeForm.label}
            onChange={(e) => setNodeForm({ ...nodeForm, label: e.target.value })} required />
          <select className={inp} value={nodeForm.node_type}
            onChange={(e) => setNodeForm({ ...nodeForm, node_type: e.target.value })}>
            <option value="host">Host</option>
            <option value="router">Router</option>
            <option value="switch">Switch</option>
          </select>
          <input className={inp} placeholder="IP (optional)" value={nodeForm.ip}
            onChange={(e) => setNodeForm({ ...nodeForm, ip: e.target.value })} />
          <button type="submit" className={`${btn} bg-green-600 hover:bg-green-500`}>+ Add Node</button>
        </form>
      )}

      {tab === "link" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-slate-400 font-semibold uppercase">Add / Toggle Link</p>
          <input className={inp} placeholder="Source node ID" value={linkForm.source}
            onChange={(e) => setLinkForm({ ...linkForm, source: e.target.value })} />
          <input className={inp} placeholder="Target node ID" value={linkForm.target}
            onChange={(e) => setLinkForm({ ...linkForm, target: e.target.value })} />
          <input className={inp} type="number" placeholder="Bandwidth (Mbps)" value={linkForm.bandwidth}
            onChange={(e) => setLinkForm({ ...linkForm, bandwidth: +e.target.value })} />
          <input className={inp} type="number" placeholder="Latency (ms)" value={linkForm.latency}
            onChange={(e) => setLinkForm({ ...linkForm, latency: +e.target.value })} />
          <button onClick={handleAddLink} className={`${btn} bg-blue-600 hover:bg-blue-500`}>+ Add Link</button>
          <button onClick={handleToggleLink} className={`${btn} bg-yellow-600 hover:bg-yellow-500`}>⇅ Toggle Up/Down</button>
        </div>
      )}

      {tab === "route" && (
        <form onSubmit={handleRoute} className="flex flex-col gap-2">
          <p className="text-xs text-slate-400 font-semibold uppercase">Simulate Routing</p>
          <input className={inp} placeholder="Source node ID" value={routeForm.source}
            onChange={(e) => setRouteForm({ ...routeForm, source: e.target.value })} required />
          <input className={inp} placeholder="Target node ID" value={routeForm.target}
            onChange={(e) => setRouteForm({ ...routeForm, target: e.target.value })} required />
          <button type="submit" className={`${btn} bg-purple-600 hover:bg-purple-500`}>Find Shortest Path</button>
          <button type="button" onClick={() => onRouteResult([])}
            className={`${btn} bg-slate-600 hover:bg-slate-500`}>Clear Path</button>
        </form>
      )}

      {tab === "delete" && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-slate-400 font-semibold uppercase">Delete Node</p>
          <div className="max-h-60 overflow-y-auto flex flex-col gap-1">
            {nodes.map((n) => (
              <div key={n.id} className="flex items-center justify-between bg-slate-700 rounded px-2 py-1">
                <span className="text-sm">{n.label} <span className="text-slate-400 text-xs">({n.id})</span></span>
                <button onClick={() => handleDeleteNode(n.id)}
                  className="text-red-400 hover:text-red-300 text-xs font-bold">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
