# AI-CEO Framework

[English](README.md) | **[日本語](README.ja.md)** | [中文](README.zh-CN.md)

![License: MIT](https://img.shields.io/github/license/JOINCLASS/ai-ceo-framework)
![GitHub stars](https://img.shields.io/github/stars/JOINCLASS/ai-ceo-framework?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/JOINCLASS/ai-ceo-framework)

## Claude Code で会社経営を丸ごと自動化

**15のAIエージェント + 6つの本番スキル + 承認パイプライン。ひとり会社の業務の大半を自動化。**

---

### 実際の会社で稼働中

AI-CEO Framework は実際の会社を運営しています。以下は2026-11-11時点で確認できる数字です。

| 指標 | 実績 | 測り方 |
|------|------|--------|
| 本番稼働開始 | **2026-02-16**（約9ヶ月） | 運用リポジトリの最初のコミット |
| 自動化によるコミット | **90%**（470件中424件） | 直近90日、`auto:` で始まるコミット |
| 定期実行ジョブ | **32本** | 稼働中の `launchd` エージェント |
| 管理部門数 | **11部門** | 開発、マーケティング、営業、財務、法務、CS、HR、出版、グロース、コンサルティング、事業開発 |
| 配布しているAIエージェント | **15** | `agents/` 内のファイル |
| 配布している再利用スキル | **6** | `skills/` 内のディレクトリ |

運用コストは Claude Code Max プランと、ヘッドレス実行の従量課金です。従量分は固定ではなく、自動化を増やすにつれて増えています。

運用している会社自体は17エージェント・13スキルで動いています。差分は出版パイプラインやアウトバウンド営業など自社固有のもので、ここでは配布していません。

以前のこのREADMEには「業務オペレーションの98%」「2025年から（1年以上）稼働」「約$250/月」と書いていました。98%は測定したものではなく、「2025年から」は誤りでした。確認できる数字に差し替えています。

CEO1人。従業員ゼロ。経営チームはすべてClaude Codeが担う。

---

## フレームワークの中身

### 15のAIエージェント (`agents/`)

各エージェントには、ペルソナ、専門分野、ワークフロー、出力テンプレート、品質チェックが定義されています。

| エージェント | 役職 | 主な機能 |
|------------|------|---------|
| **CTO** | 最高技術責任者 | スプリント計画、コードレビュー、アーキテクチャ判断、ホットフィックス管理 |
| **CMO** | 最高マーケティング責任者 | コンテンツ戦略、SEO、広告キャンペーン、SNS運用、分析 |
| **CFO** | 最高財務責任者 | 月次P&L、コスト最適化、請求書発行、キャッシュフロー予測 |
| **CSO** | 最高営業責任者 | パイプライン管理、提案書作成、リード戦略、CRM |
| **Legal** | 法務責任者 | 契約書レビュー、コンプライアンスチェック、OSSライセンス監査、利用規約/プライバシーポリシー |
| **CS Lead** | カスタマーサクセス | エスカレーション管理、FAQ整備、オンボーディング最適化、NPS |
| **HR** | 人事責任者 | エージェントスキル監査、トレーニング計画、パフォーマンスレビュー |
| **Publisher** | 出版部門長 | 書籍企画、執筆、品質スコアリング、マルチチャネル出版 |
| **Content Engine** | コンテンツプロデューサー | SEO記事、書籍、LP、広告コピー、SNS投稿 |
| **Growth** | グロースハッカー | ファネル最適化、A/Bテスト、マネタイズ、価格戦略 |
| **Consulting** | コンサルティングVP | AI自動化コンサルティング、診断、提案書 |
| **BizDev** | 事業開発 | リード獲得、パートナーシップ開発、アップセル戦略 |
| **Tax Accountant** | 税務アドバイザー | 仕訳入力、確定申告準備、節税対策、税務カレンダー |
| **Morning Digest** | デイリーブリーフィング | 全部門の状態を収集し、CEOへ朝のダイジェストを生成 |
| **Setup Wizard** | オンボーディング | インタビュー形式のセットアップ、初期設定ファイルを自動生成 |

### 6つのスキル (`skills/`)

エージェントが特定のタスクを実行するために呼び出す、再利用可能なスキル定義。

| スキル | 用途 |
|--------|------|
| `validate-hypothesis` | 6フェーズのビジネス仮説検証（誰も欲しがらないものを作ることを防ぐ） |
| `write-blog` | プラットフォーム別スコアリング付きブログ記事作成（75点以上が基準） |
| `polish-content` | ブログ記事の編集・品質改善 |
| `upgrade-automation` | Claude Codeの新機能を検出し、自動化をアップグレード |
| `generate-cover` | HTML+CSS+Playwrightによる書籍カバー画像生成 |
| `ai-ceo-command-execution` | `/ai-ceo:init`・`morning`・`status`・`approve`・`reject` の手順（使うときだけ読み込むよう `CLAUDE.md` から分離） |

### Orchestrator (`CLAUDE.md`)

システムの頭脳。単一のCLAUDE.mdが以下を担います:

- 自然言語のリクエストを理解し、適切な部門へルーティング
- 対外アクションの承認パイプラインを管理
- 部門横断タスクの調整
- 新施策に対する仮説検証ゲートの強制
- コンテキスト使用率を最小限に維持（10-15%）

### Steering Files (`steering/`)

| ファイル | 用途 |
|---------|------|
| `permissions.md` | 権限レベル（read-only / draft / execute）、コスト閾値、デプロイルール |
| `policies.md` | セキュリティ、品質管理、コスト管理、開発プロセス、コンプライアンスポリシー |
| `daily-plan.md` | 無人で動く部署が1日の計画表どおりに働くためのルール |

### 無人で動く部署 (`org/`, `scripts/`) — 任意

CEO が見ていない間も、歯止めをかけたうえで部署に仕事を進めさせます。

- **1部署1ファイルの定義**（`org/*.yaml`）: 脳になるエージェント、モデルと effort、使えるツールと禁止するツール、1回の実行時間の上限、完了の受け入れ条件（`quality_gate`）
- **1日の計画表**（`.company/daily-plan/YYYY-MM-DD.md`）: `scripts/run-department.sh <部署>` が、今日の計画表から部署ごとに次の仕事を渡します。計画に無い仕事はしません
- **別のエージェントによる品質ゲート:** 部署が「done」にした仕事を、担当の会話を見ていない読み取り専用のエージェントが成果物の実物で確かめます。不合格は理由付きで1回だけ差し戻し、2回目は failed
- **部署の協働:** 仕事に `(after: #3)` と書くと、#3 が終わるまで待ちます（開発部が作る → マーケが告知する）
- **監査ログ:** すべての実行と判定を `.company/scripts/logs/events.jsonl` に残します

`scripts/run-department.sh` は cron や launchd から起動します。PyYAML の入った Python 3 が必要です。詳しくは `org/README.md` と `steering/daily-plan.md`。

### オフィス画面 (`office/`) — 任意

各部署がいま何をしているか（作業中・許可待ち・完了・エラー）を3Dのオフィスでリアルタイムに表示します。Claude Code のフックで動き、`.company/scripts/logs/events.jsonl` も読むので、無人実行や品質ゲートの判定（合格のチェック・差し戻し）もその場で表示されます。読み取り専用の **Today** パネルで今日の計画と承認待ちを確認できます。

```bash
node office/server.mjs          # http://localhost:4317
node office/server.mjs --demo   # Claude なしで模擬イベントを表示
```

![オフィス画面](docs/office.png)

Node のファイル1つで依存パッケージなし、標準では localhost のみで待ち受けます。設定とフック: [`office/README.md`](office/README.md)（英語）

### セットアップスクリプト (`setup.sh`)

5分で完了。スクリプトを実行し、いくつかの質問に答えるだけで、AI-CEO Frameworkが稼働します。

---

## アーキテクチャ

```mermaid
flowchart TD
    CEO["CEO（あなた）"]
    ORC["CLAUDE.md\n（Orchestrator）"]
    
    CEO -->|自然言語| ORC
    
    ORC --> CTO["CTO Agent\nスプリント, コードレビュー"]
    ORC --> CMO["CMO Agent\nコンテンツ, SEO, 広告"]
    ORC --> CFO["CFO Agent\nP&L, 請求書"]
    ORC --> CSO["CSO Agent\n営業パイプライン"]
    ORC --> LGL["Legal Agent\n契約, コンプライアンス"]
    ORC --> PUB["Publisher Agent\n書籍, マルチチャネル"]
    ORC --> MORE["+ 他9エージェント..."]
    
    ORC --> HYP["仮説検証"]
    ORC --> APQ["承認\nパイプライン"]
    
    HYP -->|Go / No-Go| ORC
    APQ -->|CEOが承認| EXE["実行"]
    APQ -->|CEOが却下| REJ["却下 + フィードバック"]
    
    style CEO fill:#f9a825,stroke:#f57f17,color:#000
    style ORC fill:#1565c0,stroke:#0d47a1,color:#fff
    style HYP fill:#7b1fa2,stroke:#4a148c,color:#fff
    style APQ fill:#c62828,stroke:#b71c1c,color:#fff
    style EXE fill:#2e7d32,stroke:#1b5e20,color:#fff
```

## 仕組み

### 承認パイプライン

対外的なアクション（メール送信、SNS投稿、請求書発行、デプロイ）はすべて以下のフローを通ります:

1. **エージェントがドラフトを作成** し、`approval-queue.md` に登録
2. **CEOがレビュー** `/ai-ceo:approve <id>` または `/ai-ceo:reject <id> "理由"` で判断
3. **承認されたアイテムが自動実行** される

これにより、AIが不適切なメールを送ったり、壊れたコードを本番にデプロイすることを防ぎます。

### 品質ゲート付きの無人実行（任意）

```mermaid
flowchart LR
    P["朝の計画"] --> R["run-department.sh"] --> W["エージェントが仕事を進める"] --> G{"品質ゲート\n（読み取り専用の別エージェント）"}
    G -->|pass| D["完了"]
    G -->|reject| F1["1回目の不合格:\n理由付きで todo に戻す"] --> W
    G -->|reject again| F2["2回目の不合格:\nfailed"]
```

1. **計画表** `.company/daily-plan/YYYY-MM-DD.md` に、部署ごとに0〜3件の仕事を「完了条件」付きで書く
2. **`scripts/run-department.sh <部署>`**（cron・launchd から起動）が部署に次の仕事を渡し、`org/<部署>.yaml` のモデル・ツール・時間上限でエージェントを動かす
3. **担当の会話を見ていない別のエージェント**が、完了条件と部署の `quality_gate` で成果物の実物を確かめる
4. **行どうしの前後関係:** `(after: #3)` と書くと #3 を待つ

cron の例（10分おき、開発部）:

```
*/10 9-18 * * * cd /path/to/your-project && .company/scripts/run-department.sh dev
```

### 仮説検証ゲート

新しいプロダクト、広告チャネル、大きな投資を行う前に:

1. **Phase 0**: アイデアの出所を確認（顧客起点か自分起点か？）
2. **Gate 1**: 市場の存在確認（データに基づく裏付け）
3. **Gate 2**: 顧客・競合インタビュー（3社以上）
4. **Gate 3**: インタビュー評価（ファクト強度スコアリング）
5. **Gate 4**: 支払い意思の確認（LOI、先行予約、書面でのコミットメント）
6. **Gate 5**: 最小限の実証テスト（ノーコードで検証）
7. **判定**: Go / No-Go / 撤退（学びの文書化付き）

リトライは最大2回。2回失敗したら撤退レポートが生成されます。誰も欲しがらないものを作ることを防ぐための仕組みです。

---

## クイックスタート（5分）

### 1. クローンとセットアップ

```bash
git clone https://github.com/JOINCLASS/ai-ceo-framework.git

# あなたのプロジェクトのディレクトリでセットアップスクリプトを実行（フレームワークのリポジトリ内では実行しない）
cd your-project
bash ../ai-ceo-framework/setup.sh
```

スクリプトが `CLAUDE.md`、`.claude/agents/`、`.claude/skills/`、`.company/`（steering・部署の定義・スクリプト）をプロジェクトにコピーします。

### 2. セットアップの質問に回答

スクリプトから以下の質問がされます:
- 会社名とあなたの名前（必須）
- 月のAI予算と、1件あたりの自動承認の上限
- 会計・マーケティング・アクセス解析のツール
- コンテンツの置き場所、出版先、対象読者

最初の2つ以外は初期値があり、Enter でそのまま使えます。
そのあと Claude Code を開いて `/ai-ceo:init` を実行してください。事業とプロダクトについて質問され、`VISION.md`・`STATE.md`・`ROADMAP.md` と各部門・プロダクトの状態ファイルが作られます。

### 3. 使い始める

プロジェクトディレクトリでClaude Codeを開き、自然な言葉で話しかけるだけです:

```
> 「今日の状況は？」
> 「AI自動化についてブログ記事を書いて」
> 「開発スプリントを回して」
> 「この契約書をレビューして: [貼り付け]」
> 「クライアントXへの請求書を作って」
> 「マーケティングのKPIを教えて」
```

コマンドを直接指定することもできます:

```
> /ai-ceo:morning          -- 朝のブリーフィング
> /ai-ceo:status           -- 状態確認
> /ai-ceo:dev:sprint       -- 開発スプリント実行
> /ai-ceo:mkt:content-plan -- 月間コンテンツカレンダー
> /ai-ceo:fin:monthly-report -- 月次P&L
> /ai-ceo:approve AQ-001   -- 承認待ちアイテムを承認
```

---

## ディレクトリ構成

セットアップ後、プロジェクトは以下の構成になります:

```
your-project/
  CLAUDE.md                          # Orchestrator（メインの頭脳）
  .claude/
    agents/
      cto-agent.md                   # 15のエージェント定義
      cmo-agent.md
      ...
    skills/
      validate-hypothesis/SKILL.md         # 6つのスキル定義
      write-blog/SKILL.md
      ...
  .company/
    VISION.md                        # ミッション・ビジョン
    STATE.md                         # 現在の経営状態
    ROADMAP.md                       # 四半期ロードマップ
    approval-queue.md                # 承認待ちキュー
    steering/
      permissions.md                 # 権限レベル・閾値
      policies.md                    # 会社ポリシー
      brand.md                       # ブランドガイドライン
      tech-stack.md                  # 技術スタック規約
      daily-plan.md                  # 1日の計画のルール
    products/
      {product-name}/
        STATE.md                     # プロダクト別状態
    departments/
      dev/STATE.md                   # 部門別状態
      marketing/STATE.md
      sales/STATE.md
      finance/STATE.md
      cs/STATE.md
      legal/STATE.md
      hr/STATE.md
      publishing/STATE.md
      consulting/STATE.md
    decisions/
      {YYYY-MM}.md                   # CEO意思決定ログ
    org/                             # 部署の定義（エージェント・モデル・ツール・品質ゲート）
      dev.yaml
      sales.yaml
      ...
    scripts/                         # 無人実行と品質ゲート
      run-department.sh
      lib/
    daily-plan/
      {YYYY-MM-DD}.md                # 今日の計画表
```

---

## よくある質問

**Q: Claude Codeの無料プランでも使えますか？**
A: フレームワーク自体はどのClaude Codeプランでも動作します。ただし、サブエージェント（Agent toolを使用）にはClaude Code Max（$100/月）、またはAnthropic APIキーを設定したClaude Codeが必要です。最適なパフォーマンスのためにはClaude Code Maxを推奨します。

**Q: 対応言語は？**
A: フレームワークのテンプレートは英語です。すべてのエージェント定義とコマンドは英語で動作します。セットアップ後に、お好きな言語で動作するようカスタマイズ可能です。

**Q: 独自のエージェントを追加できますか？**
A: はい。`.claude/agents/` に同じフォーマット（frontmatter + ペルソナ + ワークフロー + 品質チェック）で新しい `.md` ファイルを作成するだけです。Orchestratorが自動的に検出します。

**Q: 不要なエージェントを削除できますか？**
A: はい。エージェントファイルを削除するだけです。Orchestratorは存在しない部門があっても正常に動作します。

**Q: 長いCLAUDE.mdを書くだけとは何が違うのですか？**
A: 3つの重要な違いがあります: (1) Orchestratorはサブエージェントに委任することで、コンテキスト使用率を10-15%に抑えます。すべてをひとつのプロンプトに詰め込むことはしません。 (2) 承認パイプラインにより、AIが無許可で対外アクションを実行することを防ぎます。 (3) 各エージェントが専門的な知識、品質チェック、出力テンプレートを持っており、モノリシックなCLAUDE.mdでは維持できない精度を実現します。

**Q: データは安全ですか？**
A: すべてのデータはローカルの `.company/` ディレクトリに保存されます。Claude Codeの通常のAPI通信以外に、外部にデータが送信されることはありません。セキュリティポリシーと権限管理が標準で組み込まれています。

**Q: チーム（ソロではなく）でも使えますか？**
A: フレームワークはひとり会社向けに設計されていますが、少人数のチームでも問題なく使えます。承認パイプラインは単一の意思決定者（CEO）を前提としています。大規模なチームの場合は、承認フローのカスタマイズが必要かもしれません。

**Q: エージェントが失敗したらどうなりますか？**
A: エラーハンドリングが組み込まれています。フィードバック付きで最大3回リトライし、それでも失敗した場合は承認キュー経由でCEOにエスカレーションされます。エラーログは各部門の error-log.md に記録されます。無人実行では、`max_minutes` を超えた実行は打ち切って failed にし、done にした仕事は品質ゲートの確認を通ってはじめて完了と認められます。

---

## 書籍で背景を読む

このフレームワークを実際の会社で動かした記録は、書籍『[Claude Codeで会社を動かす](https://zenn.dev/joinclass/books/claude-code-ai-ceo)』にまとめています（Zennで無料章あり）。

---

## プロフェッショナルサポート

AI-CEO Frameworkの導入を支援します。合同会社ジョインクラスでは、AI業務自動化コンサルティングを提供しています。

- **無料AI業務診断（30分）** — あなたの事業の業務フローを分析し、AI自動化の効果が最も高い業務TOP3を特定します
- **カスタムセットアップ** — あなたの事業に合わせてフレームワークを設定します
- **月額顧問** — AI運用の継続的な最適化を支援します

[無料診断を申し込む →](https://joinclass.co.jp/#cta)

---

## Before / After

| | AI-CEOなし | AI-CEOあり |
|---|---|---|
| **セットアップ** | 巨大なCLAUDE.md 1つに全部詰め込み | 15の専門エージェント + 薄いOrchestrator |
| **コンテキスト使用** | 即座に100%消費 | Orchestratorは10-15%、残りは委任 |
| **対外アクション** | AIがメール送信・デプロイし放題 | 承認パイプライン: ドラフト -> レビュー -> 実行 |
| **エラー対応** | エラーは無視される | 自動リトライ3回、その後CEOへエスカレーション |
| **新施策** | まず作る、検証は後回し | 仮説検証ゲート（6フェーズ） |
| **品質** | 基準なし | エージェントごとの品質チェック + スコア閾値 |
| **スケーリング** | 全部書き直し | `.md`ファイルを追加するだけ、Orchestratorが自動検出 |

---

## このフレームワークの本質

これはプロンプト集ではありません。**AIで会社を運営するための、本番グレードのオペレーティングシステム**です。すべてのエージェント、すべてのワークフロー、すべての品質チェックは、2026年2月からの日常的な運用を通じて磨き上げられたものです。最もよく使うのは仮説検証スキルで、2026年8月には事業を3つに絞り5つのプロダクトから撤退する判断にも使いました。

Claude Codeで会社全体を運営してきた経験の結晶 -- 失敗も、修正も、生き残ったフレームワークも、すべてです。

---

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=JOINCLASS/ai-ceo-framework&type=Date)](https://star-history.com/#JOINCLASS/ai-ceo-framework)

---

## コントリビューション

コントリビューションを歓迎します! バグ報告、機能リクエスト、プルリクエスト -- どんな貢献も大歓迎です。

- **Issues**: バグやアイデアがあれば [Issueを作成](https://github.com/JOINCLASS/ai-ceo-framework/issues) してください。
- **Pull Requests**: リポジトリをフォークし、変更を加えてPRを送ってください。変更は焦点を絞り、明確な説明を付けてください。
- **Discussions**: Issueほどではない質問やアイデアは [Discussion](https://github.com/JOINCLASS/ai-ceo-framework/discussions) でどうぞ。

---

## ライセンス

MIT License。詳細は [LICENSE](LICENSE) をご覧ください。

---

Claude Codeで構築。本番環境で検証済み。あなたの会社でもすぐに使えます。
