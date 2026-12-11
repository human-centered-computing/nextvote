[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — 群体信息收集与集体决定

> 本私有仓库由框架规范初始化。实现、发布和上线准备工作须另行审查。原始框架资料和历史保留不变。
>
> [源规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.md) · [规划和分析](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> 本地化规范：英文为规范、默认和后备语言；德语、土耳其语和阿拉伯语为必需的可选译文，可保留其他已有语言。 [HCC 政策](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## 仓库和模块依赖

- **独立产品仓库:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [框架仓库目录](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**相关模块和仓库（设计参考，并非运行时集成证明）:**

- [NextID](https://github.com/human-centered-computing/nextid) · [框架规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [框架规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [框架规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [框架规范](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.md)

## 目标

NextVote 是拟议的 NextLife 应用程序，用于**收集指定群体的结构化信息**，以及在适当条件下从有资格的个人或群体**获得投票或经授权的决定**。设两种模式：

1. **群体信息／征询意见：**收集指定人群或所选参与者的共同问题、调查、需求评估、集体经验和看法。答复可用于改进服务和以人为本的评估，但调查结果**并不自动具有法律约束力**。
2. **投票／决定：**根据事先规定的资格、范围、流程、秘密性、法定人数、约束力、结果核验和申诉规则，向依法有资格的个人或群体提供明确的问题与选项。提供在线选票本身不能转让机构权力。

## 与 NextVoice 和 NextResult 的关系

| 输入或结果 | 拟议负责人 |
| --- | --- |
| 个人提交问题、解决方案或个人影响测量 | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.md) |
| 对指定人群进行协调调查 | **NextVote — 信息模式** |
| 群体中有资格的成员正式或咨询性地表达偏好或决定 | **NextVote — 决定模式** |
| 将合法且适用的个人及群体证据与实施记录结合，评估对人的实际生活影响 | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md) |

NextVote 收集的群体信息可能包括干预**之前和之后**的测量。记录总体、抽样方法、未答复、问卷版本、时间、答复分布及偏差。**没有证据，不能把便利抽样当作有代表性的样本。**

## 数据、法律与保障

两种模式有**不同的访问规则**：群体调查可按正当目的保密或使用假名；适用秘密投票时，不得将选择关联到可识别的 NextVoice 提交内容，也不能按可揭示个人偏好的方式发布。按规定分离资格核验与秘密选票数据。

拟定事件字段：`event_id`、`mode`（咨询、信息、具约束力或非约束力投票）、问题集和版本、指定群体、资格认定主体、访问／同意／法律依据、开放和截止时间、计票与核验、参与限制、异议、发布限制及结果引用。

AI 可协助使用易懂语言、汇总总结、排查异常和改进问题；**由获授权人员制定问题、批准决策规则并核验结果**。AI 不选择选民，也不自主作出具有约束力的机构决定。

## 架构和当前状态

此处管理应用专属界面和集成。共享的开源 Core 组件独立管理版本，并通过下列目录引用： [Core 目录](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md).

个人 NextLife 仓库中已有 NextVote 应用工作区，可供后续审查。**没有复制其中代码；这些新模式是拟议需求，不是经核验实现的功能。** 迁移前审查依赖、权利、许可证、隐私与密钥。 [现有 NextVote 应用工作区](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote).

[NextResult 证据算法](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.md) · [NextAgora 参与式治理](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.md)
