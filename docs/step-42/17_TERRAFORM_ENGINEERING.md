# 17 Terraform Engineering

Date: 2026-12-27

The Terraform section uses a placeholder `example_instance` resource. Learners change desired size, inspect a plan diff, and see drift against a mutated record.

`terraform apply` is not run. No cloud resource is created or destroyed. The existing `diffIacState` helper is reused.
