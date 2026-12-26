export function checkWriteQuorum(healthy, total) {
  return healthy >= Math.floor(total / 2) + 1;
}
