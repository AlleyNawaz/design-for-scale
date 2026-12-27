# Step 55 Frontend Performance

## Module

The performance module covers Core Web Vitals, Largest Contentful Paint, Interaction to Next Paint, Cumulative Layout Shift, First Contentful Paint, Time to First Byte, bundle size, code splitting, tree shaking, lazy loading, image optimization, font loading, critical CSS, rendering performance, long tasks, main-thread blocking, memory leaks, caching, CDN delivery, performance budgets, real-user monitoring, and synthetic testing.

The module teaches measurement before change. It does not invent Lighthouse scores or field metrics.

## Laboratories

- Bundle size analysis: sums teaching module sizes and can drop an unused chart module.
- Core Web Vitals diagnostic: classifies learner-supplied numbers against published cutoffs. LCP uses 2500 and 4000. INP uses 200 and 500. CLS uses 0.1 and 0.25.
- JavaScript performance profile: flags teaching tasks longer than 50 milliseconds.

The Core Web Vitals laboratory varies LCP, INP, and CLS independently. Default teaching inputs are LCP 1800, INP 180, and CLS 0.05. Failure inputs include LCP 4200, INP 420, and CLS 0.30. The laboratory states that the classification is not a live measurement.

## Related case

`ecs-frontend-bundle-optimization-hypothetical` asks the learner to split unused chart code and keep an entry budget. The case tells the learner not to invent a Lighthouse score.

## Limits

No Lighthouse run, field Core Web Vitals collection, or real-user monitoring was performed for this step. The production build size is recorded in the validation report as a build artifact size, not as a user-facing performance score.
