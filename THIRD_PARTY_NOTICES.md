# Third-party notices

MAPLE Harness integrates with DeepSeek Harness as an MIT-licensed host. The
upstream host remains a separate dependency and retains its original copyright,
license, and About-page attribution. From v0.3.0, MAPLE Harness's own source,
brand assets, sidecar, skills, case explorer, and example workbooks are distributed
under the PolyForm Noncommercial License 1.0.0 in [LICENSE](LICENSE). Releases
v0.2.6 and earlier remain available under the ISC license.

The release builder vendors a pinned snapshot of the LiveOpt research core in
`vendor/liveopt-core` so a standalone checkout can be installed reproducibly. That
snapshot is generated from the corresponding research repository revision and keeps
its ISC license.

The solution explorer includes Apache ECharts (Apache-2.0) and Lucide (ISC). Their
license files and the ECharts notice are distributed in
`src/liveopt_dsh/assets/explorer/` and included in installed Python wheels.
