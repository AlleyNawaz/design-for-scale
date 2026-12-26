// Project 11: Internal Developer Platform (IDP) Golden Path Scaffolder
export function scaffoldGoldenService({ name, team, tier }) {
  return {
    name,
    owner: team,
    defaults: {
      tls: true,
      otelTracing: true,
      nonRootContainer: true,
      probes: ['/livez', '/readyz'],
      costTags: { team, service: name, tier },
    },
  };
}
