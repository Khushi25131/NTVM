import { useEffect, useRef } from "react";
import * as d3 from "d3";

const NODE_COLORS = { router: "#f59e0b", switch: "#3b82f6", host: "#22c55e" };
const NODE_RADIUS = 22;

export default function TopologyGraph({ topology, health, routePath, onNodeClick }) {
  const svgRef = useRef(null);
  const simRef = useRef(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const { width, height } = svgRef.current.getBoundingClientRect();
    const g = svg.append("g");

    svg.call(
      d3.zoom().scaleExtent([0.4, 3]).on("zoom", (e) => g.attr("transform", e.transform))
    );

    // Arrow marker for directed feel (optional)
    svg.append("defs").append("marker")
      .attr("id", "arrow").attr("viewBox", "0 -5 10 10")
      .attr("refX", 30).attr("refY", 0)
      .attr("markerWidth", 6).attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path").attr("d", "M0,-5L10,0L0,5").attr("fill", "#94a3b8");

    const nodes = topology.nodes.map((n) => ({ ...n }));
    const links = topology.links.map((l) => ({ ...l }));

    const linkEl = g.append("g").selectAll("line").data(links).join("line")
      .attr("stroke-width", 2)
      .attr("stroke", (d) => {
        if (d.status === "down") return "#ef4444";
        const inPath =
          routePath.length > 1 &&
          routePath.some((_, i) =>
            i < routePath.length - 1 &&
            ((routePath[i] === d.source && routePath[i + 1] === d.target) ||
             (routePath[i] === d.target && routePath[i + 1] === d.source))
          );
        return inPath ? "#a855f7" : "#94a3b8";
      })
      .attr("stroke-dasharray", (d) => (d.status === "down" ? "6 3" : null))
      .attr("stroke-width", (d) => {
        const inPath =
          routePath.length > 1 &&
          routePath.some((_, i) =>
            i < routePath.length - 1 &&
            ((routePath[i] === d.source && routePath[i + 1] === d.target) ||
             (routePath[i] === d.target && routePath[i + 1] === d.source))
          );
        return inPath ? 4 : 2;
      });

    // Health label on links
    const linkLabel = g.append("g").selectAll("text").data(links).join("text")
      .attr("font-size", 10).attr("fill", "#64748b").attr("text-anchor", "middle");

    const nodeEl = g.append("g").selectAll("g").data(nodes).join("g")
      .style("cursor", "pointer")
      .call(
        d3.drag()
          .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
          .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
          .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; })
      )
      .on("click", (_, d) => onNodeClick(d.id));

    nodeEl.append("circle")
      .attr("r", NODE_RADIUS)
      .attr("fill", (d) => NODE_COLORS[d.type] ?? "#94a3b8")
      .attr("stroke", (d) => (routePath.includes(d.id) ? "#a855f7" : "#1e293b"))
      .attr("stroke-width", (d) => (routePath.includes(d.id) ? 3 : 1.5));

    // Icon text
    const icons = { router: "R", switch: "SW", host: "H" };
    nodeEl.append("text")
      .attr("text-anchor", "middle").attr("dy", "0.35em")
      .attr("font-size", 11).attr("font-weight", "bold").attr("fill", "white")
      .text((d) => icons[d.type] ?? "?");

    nodeEl.append("text")
      .attr("text-anchor", "middle").attr("dy", NODE_RADIUS + 14)
      .attr("font-size", 11).attr("fill", "#e2e8f0")
      .text((d) => d.label);

    const sim = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d) => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .on("tick", () => {
        linkEl
          .attr("x1", (d) => d.source.x).attr("y1", (d) => d.source.y)
          .attr("x2", (d) => d.target.x).attr("y2", (d) => d.target.y);

        linkLabel
          .attr("x", (d) => (d.source.x + d.target.x) / 2)
          .attr("y", (d) => (d.source.y + d.target.y) / 2 - 6)
          .text((d) => {
            const h = health[d.id];
            return h && h.latency_ms != null ? `${h.latency_ms}ms` : "";
          });

        nodeEl.attr("transform", (d) => `translate(${d.x},${d.y})`);
      });

    simRef.current = sim;
    return () => sim.stop();
  }, [topology, health, routePath]);

  return <svg ref={svgRef} className="w-full h-full" />;
}
