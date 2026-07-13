import networkx as nx
from models import Node, Router, Switch, Link, NodeType, LinkStatus
from typing import Optional


class TopologyManager:
    def __init__(self):
        self.graph = nx.Graph()
        self.nodes: dict[str, Node] = {}
        self.links: dict[str, Link] = {}
        self._seed_demo()

    def _seed_demo(self):
        """Pre-load a simple demo topology."""
        r1 = Router("r1", "Router-1", "10.0.0.1")
        r2 = Router("r2", "Router-2", "10.0.0.2")
        s1 = Switch("s1", "Switch-1")
        h1 = Node("h1", "Host-1", NodeType.HOST, "192.168.1.1")
        h2 = Node("h2", "Host-2", NodeType.HOST, "192.168.1.2")
        h3 = Node("h3", "Host-3", NodeType.HOST, "192.168.2.1")

        for n in [r1, r2, s1, h1, h2, h3]:
            self._add_node(n)

        for src, tgt, bw, lat in [
            ("h1", "s1", 100, 1),
            ("h2", "s1", 100, 1),
            ("s1", "r1", 1000, 2),
            ("r1", "r2", 1000, 5),
            ("r2", "h3", 100, 1),
        ]:
            self._add_link(Link(src, tgt, bw, lat))

    # ── Node operations ──────────────────────────────────────────────────────

    def _add_node(self, node: Node):
        self.nodes[node.id] = node
        self.graph.add_node(node.id)

    def add_node(self, id: str, label: str, node_type: str, ip: Optional[str] = None) -> Node:
        nt = NodeType(node_type)
        if nt == NodeType.ROUTER:
            node = Router(id, label, ip)
        elif nt == NodeType.SWITCH:
            node = Switch(id, label, ip)
        else:
            node = Node(id, label, nt, ip)
        self._add_node(node)
        return node

    def remove_node(self, node_id: str) -> bool:
        if node_id not in self.nodes:
            return False
        # remove attached links
        for link_id in list(self.links.keys()):
            lnk = self.links[link_id]
            if lnk.source == node_id or lnk.target == node_id:
                del self.links[link_id]
        self.graph.remove_node(node_id)
        del self.nodes[node_id]
        return True

    # ── Link operations ──────────────────────────────────────────────────────

    def _add_link(self, link: Link):
        self.links[link.id] = link
        self.graph.add_edge(link.source, link.target, weight=link.latency)

    def add_link(self, source: str, target: str, bandwidth: int = 100, latency: int = 1) -> Link:
        link = Link(source, target, bandwidth, latency)
        self._add_link(link)
        return link

    def toggle_link(self, source: str, target: str) -> Optional[Link]:
        link_id = f"{source}-{target}"
        reverse_id = f"{target}-{source}"
        link = self.links.get(link_id) or self.links.get(reverse_id)
        if not link:
            return None
        if link.status == LinkStatus.UP:
            link.status = LinkStatus.DOWN
            self.graph.remove_edge(link.source, link.target)
        else:
            link.status = LinkStatus.UP
            self.graph.add_edge(link.source, link.target, weight=link.latency)
        return link

    # ── Routing ──────────────────────────────────────────────────────────────

    def shortest_path(self, source: str, target: str) -> list[str]:
        try:
            return nx.shortest_path(self.graph, source, target, weight="weight")
        except (nx.NetworkXNoPath, nx.NodeNotFound):
            return []

    # ── Serialisation ────────────────────────────────────────────────────────

    def snapshot(self) -> dict:
        return {
            "nodes": [n.to_dict() for n in self.nodes.values()],
            "links": [l.to_dict() for l in self.links.values()],
        }
