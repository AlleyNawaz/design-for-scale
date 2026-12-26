export function planRotation(members) {
  return { size: members.length, sustainable: members.length >= 6, primary: members[0], secondary: members[1] ?? members[0] };
}
