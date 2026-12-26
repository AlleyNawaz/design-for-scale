// Project 07: Kubernetes Incident Runbook Classifier
export function diagnosePodFailure(reason) {
  if (reason === 'OOMKilled') return 'Raise memory limit or fix leak (exit 137).';
  if (reason === 'Pending') return 'Check node capacity, requests, taints, and PVC binding.';
  if (reason === 'ImagePullBackOff') return 'Verify image tag, registry URL, and imagePullSecrets.';
  if (reason === 'CrashLoopBackOff') return 'Inspect kubectl logs --previous and startup env config.';
  return 'Inspect kubectl describe pod events.';
}
