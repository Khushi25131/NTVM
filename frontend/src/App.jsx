import { useState } from "react";
import { useWebSocket } from "./hooks/useWebSocket";
import TopologyGraph from "./components/TopologyGraph";
import Controls from "./components/Controls";
import StatusPanel from "./components/StatusPanel";

export default function App() {
  const { topology, health } = useWebSocket("ws://localhost:8000/ws");
  const [routePath, setRoutePath] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      {/* Left sidebar — controls */}
      <aside className="w-64 shrink-0 bg-slate-800 border-r border-slate-700 p-3 overflow-y-auto">
        <h1 className="text-lg font-bold text-purple-400 mb-1">NetViz</h1>
        <p className="text-xs text-slate-500 mb-3">Network Topology Visualizer</p>
        <Controls nodes={topology.nodes} onRouteResult={setRoutePath} />
      </aside>

      {/* Center — D3 canvas */}
      <main className="flex-1 relative">
        <div className="absolute inset-0">
          <TopologyGraph
            topology={topology}
            health={health}
            routePath={routePath}
            onNodeClick={(id) => setSelectedNode(id === selectedNode ? null : id)}
          />
        </div>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-slate-800/90 rounded p-2 text-xs flex gap-3">
          {[["#f59e0b", "Router"], ["#3b82f6", "Switch"], ["#22c55e", "Host"]].map(([color, label]) => (
            <span key={label} className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full" style={{ background: color }} />
              {label}
            </span>
          ))}
          <span className="flex items-center gap-1">
            <span className="inline-block w-5 border-t-2 border-dashed border-red-400" />
            Link Down
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-5 border-t-2 border-purple-400" />
            Active Route
          </span>
        </div>

        {/* Selected node info */}
        {selectedNode && (() => {
          const n = topology.nodes.find((x) => x.id === selectedNode);
          return n ? (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-800/95 border border-slate-600 rounded px-4 py-2 text-sm shadow-lg">
              <span className="font-bold text-purple-300">{n.label}</span>
              <span className="text-slate-400 ml-2">({n.type})</span>
              {n.ip && <span className="text-slate-500 ml-2">{n.ip}</span>}
              <button onClick={() => setSelectedNode(null)} className="ml-3 text-slate-500 hover:text-slate-300">✕</button>
            </div>
          ) : null;
        })()}
      </main>

      {/* Right sidebar — status */}
      <aside className="w-64 shrink-0 bg-slate-800 border-l border-slate-700 p-3 overflow-y-auto">
        <h2 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wide">Status</h2>
        <StatusPanel topology={topology} health={health} routePath={routePath} />
      </aside>
    </div>
  );
}
