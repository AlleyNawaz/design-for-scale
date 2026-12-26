export function routeShard(docId, shardCount) {
  let h = 0;
  for (let i = 0; i < docId.length; i++) h = (h * 31 + docId.charCodeAt(i)) >>> 0;
  return h % shardCount;
}
export function scatterGatherTopK(shardLists, k) {
  return shardLists.flat().sort((a, b) => b - a).slice(0, k);
}
