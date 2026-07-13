from enum import Enum
from dataclasses import dataclass, field
from typing import Optional


class NodeType(str, Enum):
    HOST = "host"
    ROUTER = "router"
    SWITCH = "switch"


class LinkStatus(str, Enum):
    UP = "up"
    DOWN = "down"


@dataclass
class Node:
    id: str
    label: str
    node_type: NodeType
    ip: Optional[str] = None

    def to_dict(self):
        return {
            "id": self.id,
            "label": self.label,
            "type": self.node_type.value,
            "ip": self.ip,
        }


@dataclass
class Router(Node):
    def __init__(self, id: str, label: str, ip: Optional[str] = None):
        super().__init__(id=id, label=label, node_type=NodeType.ROUTER, ip=ip)


@dataclass
class Switch(Node):
    def __init__(self, id: str, label: str, ip: Optional[str] = None):
        super().__init__(id=id, label=label, node_type=NodeType.SWITCH, ip=ip)


@dataclass
class Link:
    source: str
    target: str
    bandwidth: int = 100   # Mbps
    latency: int = 1       # ms
    status: LinkStatus = LinkStatus.UP

    @property
    def id(self):
        return f"{self.source}-{self.target}"

    def to_dict(self):
        return {
            "id": self.id,
            "source": self.source,
            "target": self.target,
            "bandwidth": self.bandwidth,
            "latency": self.latency,
            "status": self.status.value,
        }
