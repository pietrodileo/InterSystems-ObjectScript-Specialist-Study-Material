# Official source verification

Reviewed 28 December 2026. The [official certification KSA](https://www.intersystems.com/certifications/intersystems-iris-development-professional/) confirms ten T1.1 abilities and IRIS v2024.1+. Existing repository objective titles and numbering are preserved. irislatest returned 2026.2 and 2026.3 editions; these are reference editions, not a claim that every optional feature applies to all exam-supported releases. Use target-release procedures.

Verification used official pages through web research, including relevant passages for mappings, ECP, sharding, mirroring, encryption, resources, purge, BI, upgrades and REST. Local direct fetch failed and was not counted as successful. Code review is documentary/static; no IRIS instance is connected.

| Official page | Edition observed | Objectives | Claim checked |
| --- | --- | --- | --- |
| [Namespaces and Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_enviro) | 2026.2 | 1 | Logical/physical separation, defaults and mappings |
| [Configuring Namespaces](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace) | 2026.2 | 1 | Namespace defaults and configuration |
| [Using Resources to Protect Assets](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_using_resources) | 2026.3 | 1, 7, 10 | Namespace entry requires Read on globals default; underlying database privileges |
| [Useful Skills to Learn](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GORIENT_skills) | 2026.2 | 1 | Global reads and writes context |
| [Adding Mappings to a Namespace](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_namespace_addmap) | 2026.2 | 1, 3 | Global/routine/package mappings; inclusive/exclusive boundaries; manual relocation |
| [System Resource Planning and Management](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ARES) | 2026.3 | 2, 5 | Shared cache and process memory budgets; monitoring |
| [Configuring Local Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_database) | 2026.3 | 2 | Size, expansion, limits and multivolume considerations |
| [Overview of Distributed Caching](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_ecp_oview) | 2026.2 | 1, 2, 5 | Data-server ownership; caches, locks, remote access and recovery |
| [Horizontally Scaling for Data Volume with Sharding](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_SHARDING) | 2026.2 | 2, 5, 9 | Data placement and distributed query work |
| [Global Mapping and Subscript-Level Mapping](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_mapping) | 2026.2 | 3 | Global routing scope |
| [Formal Rules about Globals](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GGBL_structure) | 2026.2 | 3 | Subscript structure and ordering context |
| [Mirroring Architecture and Planning](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set) | 2026.3 | 4 | Failover pair and async roles |
| [Configuring Mirroring](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GHA_mirror_set_config) | 2026.3 | 4, 9 | Mirrored content exclusions, member properties, async roles and separate configuration synchronization |
| [Configuring System Information](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSA_config_system) | 2026.2 | 5 | System configuration context |
| [Journaling Overview](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCDI_journal) | 2026.2 | 5 | Journal versus WIJ recovery roles |
| [Sharding Reference](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSCALE_sharding_reference) | 2026.2 | 5 | Compute nodes separate workload and query throughput |
| [Upgrade an Instance](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI) | 2026.2 | 6 | Pre/post-upgrade checks, backup and supported procedures |
| [Upgrade a Mirrored System](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GCI_mirror) | 2026.3 | 6 | Four procedure choices; no universal backup-first rule |
| [Supported Version Compatibility](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ISP_interop) | 2026.3 | 6 | Release-pair and client/topology compatibility |
| [Using Encrypted Databases](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_dbmgmt) | 2026.3 | 7 | Backup and conversion procedure; key availability |
| [Additional Encryption Information](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ROARS_encrypt_other) | 2026.2 | 7 | Online backups are not automatically encrypted; separate journal encryption |
| [Auditing](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=AAUDIT) | 2026.3 | 7 | Enable requested system and application audit events |
| [Introduction to Configuration Tasks](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=ECONFIG_intro) | 2026.2 | 8 | Production configuration context |
| [Managing Databases for Productions](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=EGBP_messages_db) | 2026.2 | 8 | Dependent globals to map and migration guidance |
| [Purging Production Data](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=EGMG_purge) | 2026.2 | 8 | Header/body purge options and retained body growth |
| [Introduction to Business Intelligence](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2GS_ch_intro) | 2026.2 | 9 | BI models, pivots and dashboards |
| [Compiling and Building Cubes](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=D2MODEL_ch_build_etc) | 2026.2 | 9 | Fact/related table population and index build |
| [Choose an SQL Table Storage Layout](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GSOD_storage) | 2026.3 | 9 | Row/columnar layout distinction and release constraints |
| [IntegratedML Basics](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GIML_Basics) | 2026.2 | 9 | Predictive model lifecycle distinct from aggregation |
| [Introduction to Creating REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_intro) | 2026.2 | 10 | REST service architecture context |
| [Securing REST Services](https://docs.intersystems.com/irislatest/csp/docbook/DocBook.UI.Page.cls?KEY=GREST_securing) | 2026.3 | 10 | Authentication and authorization distinct; supported auth options |

## Link corrections

The previous GCI_upgrade, GHA_mirror_set_async, GSA_resource, GSA_audit and D2IMP_intro keys were not accessible through the research tool. Located replacements from official navigation: GCI, GHA_mirror_set_config, GSA_using_resources, AAUDIT and D2GS_ch_intro. This records a retrieval/verification failure, not proof that the old key fails on every IRIS edition. Useful remaining references were retained.

## Technical review notes

- Mapping ranges remain lower-inclusive/upper-exclusive; mapping does not copy data. Namespace entry and target-database privileges are separately explained.
- Mirrors do not copy instance security or namespace/mapping configuration. IRISAUDIT and ENSLIB are explicitly excluded system databases; application production data does not imply data stored in ENSLIB.
- Encryption conversion and backup protection follow documented scope; no cryptographic internals or bespoke implementation is proposed.
- Purge header/body behavior is configuration dependent. Operational data and audit evidence have separate requirements.
- All capacity figures are illustrative. Corrected the retained 123 GiB statement to 114.4 GiB; checked free-space denominator, IOPS/bandwidth, backlog drain and lag arithmetic.
- iKnow is qualified by supported release/deployment; no new API recipe is introduced.
