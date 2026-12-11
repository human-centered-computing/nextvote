[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — Group Information Collection and Collective Decisions


> This private repository is initialized from the Framework specification. Implementation, release and operational readiness require separate review. The original Framework material and history are preserved.
>
> [Source specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.md) · [Planning and analysis](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> **Localization standard:** English is the canonical, default and fallback language; German, Turkish and Arabic are required selectable translations. Existing additional languages may be retained. See [HCC policy](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## Repository and module dependencies

- **Independent product repository:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [Framework repository catalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**Related modules and repositories (design references; not proof of runtime integration):**

- [NextID](https://github.com/human-centered-computing/nextid) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [Framework specification](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.md)

## Purpose

NextVote is the proposed NextLife application for **collecting structured information from a defined group** and, when appropriate, **obtaining votes or authorized decisions from eligible individuals or groups**. It supports two distinct modes:

1. **Group information / consultation:** Collect common questions, surveys, needs assessments, collective experience and perceptions from a specified population or selected participants. Responses may inform service improvements and human-centered evaluation. A survey result is **not** automatically a legally binding decision.
2. **Voting / decision:** Present a defined question and options to a lawfully eligible person or group, under declared rules for eligibility, scope, process, secrecy, quorum, binding effect, result verification and appeal. Institutional authority cannot be delegated merely by offering an online ballot.

## Relationship to NextVoice and NextResult

| Input or outcome | Proposed owner |
| --- | --- |
| A single individual submits a concern, solution, or personal impact measurement | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.md) |
| A designated cohort is surveyed in a coordinated round | **NextVote — information mode** |
| Eligible group members express a formal/consultative preference or decision | **NextVote — decision mode** |
| Combine lawful, suitable individual and group evidence with implementation records to assess actual effects on people's lives | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md) |

Group information collected by NextVote may include measurements **before and after** an intervention. Document population, selection method, nonresponse, questionnaire version, period, answer distribution and bias. **Do not treat a convenient respondent group as representative without evidence.**

## Data, law and safeguards

The two modes have **different access rules**: group surveys may be confidential or pseudonymous depending on legitimate purpose; where ballot secrecy applies, vote choices must not be linked to identifiable NextVoice submissions or published in a way that reveals individual preferences. Separate participant eligibility verification from secret ballot data as required.

Proposed event fields: `event_id`, `mode` (consultation / information / binding or non-binding vote as applicable), question set/version, defined cohort and eligibility authority, access/consent/legal basis, open/close times, tally and verification method, participation limits, objections, publication restrictions and result references.

AI may assist accessible language, aggregate summaries, anomaly review and question quality; **human authorities set questions, approve decision rules and verify results**. AI does not select voters or make binding institutional decisions autonomously.

## Architecture and current status

Application-specific interfaces and integrations belong here. Shared open-source Core components should remain independently versioned and referenced through the [Core catalog](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md).

The personal NextLife repository has an [existing NextVote application workspace](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote), available for later review. **Its code has not been copied here and these new modes are proposed requirements, not verified implemented features.** Review dependencies, rights, licences, privacy and secrets before migration.

[NextResult evidence algorithm](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.md) · [NextAgora Participatory Governance](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.md)
