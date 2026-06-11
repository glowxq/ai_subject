---
name: openspec-propose
description: 一次性提出新变更并生成所有 artifacts。当用户想快速描述要构建的内容，并获得可实现的完整 proposal、design、specs 和 tasks 时使用。
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.3.1"
---

提出新变更：一次性创建变更并生成所有 artifacts。

我会创建一个包含以下 artifacts 的变更：
- proposal.md（做什么以及为什么）
- design.md（如何做）
- tasks.md（实现步骤）

准备实现时，运行 /opsx:apply

---

**输入**：用户请求中应包含一个变更名称（kebab-case），或包含他们想构建内容的描述。

**步骤**

1. **如果未提供清晰输入，询问他们想构建什么**

   使用 **AskUserQuestion tool**（开放式，无预设选项）询问：
   > "What change do you want to work on? Describe what you want to build or fix."

   根据他们的描述推导 kebab-case 名称（例如 `"add user authentication"` → `add-user-auth`）。

   **重要**：在理解用户想构建什么之前，不要继续。

2. **创建变更目录**
   ```bash
   openspec new change "<name>"
   ```
   这会在 `openspec/changes/<name>/` 下创建带 `.openspec.yaml` 的脚手架变更。

3. **获取 artifact 构建顺序**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以获取：
   - `applyRequires`：实现前所需的 artifact ID 数组（例如 `["tasks"]`）
   - `artifacts`：所有 artifacts 列表，包含状态和依赖

4. **按顺序创建 artifacts，直到可 apply**

   使用 **TodoWrite tool** 跟踪 artifact 处理进度。

   按依赖顺序遍历 artifacts（没有未完成依赖的 artifacts 优先）：

   a. **对每个 `ready` 的 artifact（依赖已满足）：**
      - 获取指令：
        ```bash
        openspec instructions <artifact-id> --change "<name>" --json
        ```
      - 指令 JSON 包含：
        - `context`：项目背景（给你的约束，不要包含在输出中）
        - `rules`：artifact 特定规则（给你的约束，不要包含在输出中）
        - `template`：输出文件应使用的结构
        - `instruction`：该 artifact 类型的 schema 特定指导
        - `outputPath`：artifact 写入位置
        - `dependencies`：要作为上下文读取的已完成 artifacts
      - 读取所有已完成依赖文件作为上下文
      - 使用 `template` 作为结构创建 artifact 文件
      - 将 `context` 和 `rules` 作为约束应用，但不要把它们复制进文件
      - 显示简短进度：`"Created <artifact-id>"`

   b. **继续，直到所有 `applyRequires` artifacts 都完成**
      - 创建每个 artifact 后，重新运行 `openspec status --change "<name>" --json`
      - 检查 `applyRequires` 中的每个 artifact ID 是否都在 artifacts 数组里具有 `status: "done"`
      - 全部完成后停止

   c. **如果某个 artifact 需要用户输入**（上下文不清楚）：
      - 使用 **AskUserQuestion tool** 澄清
      - 然后继续创建

5. **显示最终状态**
   ```bash
   openspec status --change "<name>"
   ```

**输出**

完成所有 artifacts 后，总结：
- 变更名称和位置
- 已创建 artifacts 列表及简短说明
- 就绪状态：`"All artifacts created! Ready for implementation."`
- 提示：`"Run `/opsx:apply` or ask me to implement to start working on the tasks."`

**Artifact 创建指南**

- 遵循每个 artifact 类型的 `openspec instructions` 中的 `instruction` 字段
- schema 定义 artifact 应包含什么；按它执行
- 创建新 artifact 前，先读取依赖 artifacts 作为上下文
- 使用 `template` 作为输出文件结构，并填充其中各节
- **重要**：`context` 和 `rules` 是给你的约束，不是文件内容
  - 不要将 `<context>`、`<rules>`、`<project_context>` 块复制到 artifact 中
  - 它们指导你写什么，但绝不应出现在输出中

**防护规则**
- 创建实现所需的所有 artifacts（由 schema 的 `apply.requires` 定义）
- 创建新 artifact 前，始终读取依赖 artifacts
- 如果上下文严重不清楚，询问用户；但优先做出合理决策以保持推进
- 如果同名变更已存在，询问用户是继续它还是创建新的
- 进入下一个 artifact 前，验证每个 artifact 文件确实存在
