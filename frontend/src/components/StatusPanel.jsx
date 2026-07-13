export default function StatusPanel({ topology, health, routePath }) {
  const downLinks = topology.links.filter((l) => l.status === "down");
  const upLinks = topology.links.filter((l) => l.status === "up");

  return (
    <div className="flex flex-col gap-3 text-slate-200 text-sm">
      {/* Route path */}
      {routePath.length > 0 && (
        <div className="bg-purple-900/40 border border-purple-600 rounded p-3">
          <p className="text-xs text-purple-300 font-semibold uppercase mb-1">Active Route</p>
          <div className="flex flex-wrap gap-1 items-center">
            {routePath.map((id, i) => (
              <span key={id} className="flex items-center gap-1">
                <span className="bg-purple-600 rounded px-2 py-0.5 text-xs font-bold">{id}</span>
                {i < routePath.length - 1 && <span className="text-purple-400">→</span>}
              </span>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-1">Hops: {routePath.length - 1}</p>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Nodes", value: topology.nodes.length, color: "text-green-400" },
          { label: "Links Up", value: upLinks.length, color: "text-blue-400" },
          { label: "Links Down", value: downLinks.length, color: "text-red-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-slate-700 rounded p-2 text-center">
            <p className={`text-xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Link health table */}
      <div>
        <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Link Health</p>
        <div className="max-h-52 overflow-y-auto flex flex-col gap-1">
          {topology.links.map((link) => {
            const h = health[link.id];
            const isDown = link.status === "down";
            return (
              <div key={link.id}
                className={`flex items-center justify-between rounded px-2 py-1 text-xs ${isDown ? "bg-red-900/30 border border-red-700" : "bg-slate-700"}`}>
                <span className="font-mono text-slate-300">{link.source} — {link.target}</span>
                <span className={`font-semibold ${isDown ? "text-red-400" : "text-green-400"}`}>
                  {isDown ? "DOWN" : "UP"}
                </span>
                {!isDown && h && (
                  <span className="text-slate-400">{h.latency_ms}ms / {h.packet_loss}% loss</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Node list */}
      <div>
        <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Nodes</p>
        <div className="max-h-40 overflow-y-auto flex flex-col gap-1">
          {topology.nodes.map((n) => (
            <div key={n.id} className="flex items-center justify-between bg-slate-700 rounded px-2 py-1 text-xs">
              <span className="font-mono">{n.id}</span>
              <span className="text-slate-400 capitalize">{n.type}</span>
              {n.ip && <span className="text-slate-500">{n.ip}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
