// Project 05: Secure Container Registry Admission Policy
export function canPushOrDeploy(img) {
  const reasons = [];
  if (!img.multiStage) reasons.push('use multi-stage build');
  if (img.user === 'root') reasons.push('do not run as root');
  if (!img.signed) reasons.push('missing Cosign signature');
  if (!img.sbomAttached) reasons.push('missing SBOM attestation');
  return { allowed: reasons.length === 0, reasons };
}
