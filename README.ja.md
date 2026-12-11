[English](README.md) · [Türkçe](README.tr.md) · [Deutsch](README.de.md) · [العربية](README.ar.md) · [Kurmancî](README.ku.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

# NextVote — 集団情報の収集と共同意思決定

> この非公開リポジトリはフレームワークの仕様から初期化された。実装、公開、運用準備には別途審査を要する。元の仕様資料と履歴を保全する。
>
> [元の仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVote/README.md) · [計画・分析](https://github.com/human-centered-computing/nextroadmap/tree/main/NextVote)

> ローカライズ標準：英語が正本、既定、フォールバックの言語。ドイツ語、トルコ語、アラビア語を必須の選択可能翻訳とし、ほかの既存言語も保持できる。 [HCC の方針](https://github.com/human-centered-computing/.github/blob/main/POLICIES.md#10-multilingual-and-universal-design).

## リポジトリとモジュールの依存関係

- **独立した製品リポジトリ:** [NextVote](https://github.com/human-centered-computing/nextvote)
- [フレームワークのリポジトリ一覧](https://github.com/human-centered-computing/nextlife-framework/blob/main/README.md)

**関連モジュールとリポジトリ（設計上の参照であり、動作上の連携を証明しない）:**

- [NextID](https://github.com/human-centered-computing/nextid) · [フレームワーク仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextID/README.md)
- [NextRole](https://github.com/human-centered-computing/nextrole) · [フレームワーク仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextRole/README.md)
- [NextResult](https://github.com/human-centered-computing/nextresult) · [フレームワーク仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md)
- [NextForm](https://github.com/human-centered-computing/nextform) · [フレームワーク仕様](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextForm/README.md)

## 目的

NextVote は、**定義した集団から構造化された情報を収集する**ための NextLife アプリ案である。適切な場合には、**有資格の個人または集団から投票や権限ある決定を得る**。次の二つの方式を区別する。

1. **集団情報・意見聴取：**特定の母集団または選んだ参加者から、共通する質問、アンケート、ニーズ評価、集団の経験と認識を集める。回答はサービス改善と人を中心とする評価に役立つが、調査結果が**自動的に法的拘束力を持つわけではない**。
2. **投票・意思決定：**法的資格のある人または集団に、資格、範囲、プロセス、秘密性、定足数、拘束力、結果検証、異議申立ての規則を明示して問いと選択肢を示す。オンライン投票を設けるだけでは機関の権限を委任できない。

## NextVoice と NextResult との関係

| 入力または結果 | 想定する担当 |
| --- | --- |
| 個人が懸念、解決策、本人への影響の測定を提出する | [NextVoice](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextVoice/README.md) |
| 指定集団を一斉に調査する | **NextVote — 情報モード** |
| 有資格者が正式または諮問的な選好や決定を表明する | **NextVote — 決定モード** |
| 合法かつ適切な個人・集団の証拠を実施記録と統合し、生活への実際の影響を評価する | [NextResult](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/README.md) |

NextVote の集団情報には、介入**前後**の測定も含められる。母集団、選定方法、無回答、質問票の版、期間、回答分布、偏りを記録する。**便宜的に集めた回答者を証拠なしに代表例と見なさない。**

## データ、法規、保護措置

二つのモードでは**アクセス規則が異なる**。集団調査は正当な目的に応じ秘密扱いや仮名化が可能。秘密投票では、投票内容を特定可能な NextVoice の提出内容と結び付けたり、個人の選好が明らかになる形で公表したりしない。必要に応じ投票資格の検証を秘密投票データと分離する。

イベントの項目案：`event_id`、`mode`（相談、情報、拘束的／非拘束的投票）、質問セットと版、対象集団、資格認定の権限者、アクセス・同意・法的根拠、開始と終了時刻、集計と検証方法、参加制限、異議、公表制限、結果の参照。

AI はアクセシブルな言葉、集計の要約、異常の確認、質問の品質を支援できる。**質問を定め、決定規則を承認し、結果を検証するのは権限を持つ人間**である。AI が有権者を選んだり、拘束力ある機関の決定を自律的に下したりしない。

## アーキテクチャと現在の状況

アプリ固有のインターフェースと連携はこのリポジトリに置く。共用のオープンソース Core コンポーネントは独立に版管理し、次の一覧から参照する。 [Core カタログ](https://github.com/human-centered-computing/nextlife-framework/blob/main/Core/README.md).

個人の NextLife リポジトリには既存の NextVote 作業領域があり、今後レビューできる。**コードはここにコピーしておらず、新しい方式は要件案であって実装を検証した機能ではない。** 移行前に依存関係、権利、ライセンス、プライバシー、シークレットを確認する。 [既存の NextVote アプリ作業領域](https://github.com/muratdelen/NextLife/tree/main/apps/NextVote).

[NextResult の根拠評価アルゴリズム](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextResult/EVALUATION_ALGORITHM.md) · [NextAgora の参加型ガバナンス](https://github.com/human-centered-computing/nextlife-framework/blob/main/NextAgora/discussions/participatory-governance/README.md)
