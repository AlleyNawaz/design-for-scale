export function createRoundRobin() {
  let i = 0;
  return (nodes) => nodes[i++ % nodes.length];
}

export function pickLeastConnections(nodes) {
  return [...nodes].sort((a, b) => a.active - b.active)[0];
}

export function pickP2C(nodes, rand = Math.random) {
  const i = Math.floor(rand() * nodes.length);
  let j = Math.floor(rand() * nodes.length);
  if (j === i) j = (i + 1) % nodes.length;
  return nodes[i].active <= nodes[j].active ? nodes[i] : nodes[j];
}
