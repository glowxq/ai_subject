---
name: /opsx-archive
id: opsx-archive
category: Workflow
description: 在实验性工作流中归档已完成的变更
---

在实验性工作流中归档已完成的变更。

**输入**：可选在 `/opsx:archive` 后指定一个变更名称（例如 `/opsx:archive add-auth`）。如果省略，检查是否能从对话上下文推断。如果含糊或有歧义，你必须提示用户从可用变更中选择。

**步骤**

1. **如果未提供变更名称，提示用户选择**

   运行 `openspec list --json` 获取可用变更。使用 **AskUserQuestion tool** 让用户选择。

   只显示活跃变更（不显示已归档变更）。
   如果可以获取，包含每个变更使用的 schema。

   **重要**：不要猜测或自动选择变更。始终让用户选择。

2. **检查 artifact 完成状态**

   运行 `openspec status --change "<name>" --json` 检查 artifact 完成状态。

   解析 JSON 以理解：
   - `schemaName`：正在使用的工作流
   - `artifacts`：artifact 列表及其状态（`done` 或其他）

   **如果存在未处于 `done` 状态的 artifacts：**
   - 显示警告，列出未完成的 artifacts
   - 提示用户确认是否继续
   - 用户确认后继续

3. **检查任务完成状态**

   读取 tasks 文件（通常是 `tasks.md`）以检查未完成任务。

   统计标记为 `- [ ]`（未完成）与 `- [x]`（已完成）的任务数量。

   **如果发现未完成任务：**
   - 显示警告，说明未完成任务数量
   - 提示用户确认是否继续
   - 用户确认后继续

   **如果不存在 tasks 文件：** 不显示任务相关警告，继续执行。

4. **评估 delta spec 同步状态**

   检查 `openspec/changes/<name>/specs/` 下是否存在 delta specs。如果不存在，则不提示同步，直接继续。

   **如果存在 delta specs：**
   - 将每个 delta spec 与对应的主 spec `openspec/specs/<capability>/spec.md` 比较
   - 判断会应用哪些变更（新增、修改、删除、重命名）
   - 在提示用户前显示合并后的摘要

   **提示选项：**
   - 如果需要同步：`"Sync now (recommended)"`、`"Archive without syncing"`
   - 如果已经同步：`"Archive now"`、`"Sync anyway"`、`"Cancel"`

   如果用户选择同步，使用 Task tool（subagent_type: `"general-purpose"`，prompt: `"Use Skill tool to invoke openspec-sync-specs for change '<name>'. Delta spec analysis: <include the analyzed delta spec summary>"`）。无论用户如何选择，都继续归档。

5. **执行归档**

   如果归档目录不存在，创建它：
   ```bash
   mkdir -p openspec/changes/archive
   ```

   使用当前日期生成目标名称：`YYYY-MM-DD-<change-name>`

   **检查目标是否已存在：**
   - 如果存在：报错失败，建议重命名现有归档或使用其他日期
   - 如果不存在：将变更目录移动到归档目录

   ```bash
   mv openspec/changes/<name> openspec/changes/archive/YYYY-MM-DD-<name>
   ```

6. **显示摘要**

   显示归档完成摘要，包括：
   - 变更名称
   - 使用的 schema
   - 归档位置
   - Spec 同步状态（已同步 / 跳过同步 / 无 delta specs）
   - 关于任何警告的说明（未完成 artifacts/tasks）

**成功时输出**

```
## 归档完成

**变更：** <change-name>
**Schema：** <schema-name>
**已归档到：** openspec/changes/archive/YYYY-MM-DD-<name>/
**Specs：** ✓ 已同步到主 specs

所有 artifacts 均已完成。所有任务均已完成。
```

**成功时输出（无 Delta Specs）**

```
## 归档完成

**变更：** <change-name>
**Schema：** <schema-name>
**已归档到：** openspec/changes/archive/YYYY-MM-DD-<name>/
**Specs：** 无 delta specs

所有 artifacts 均已完成。所有任务均已完成。
```

**成功但有警告时输出**

```
## 归档完成（带警告）

**变更：** <change-name>
**Schema：** <schema-name>
**已归档到：** openspec/changes/archive/YYYY-MM-DD-<name>/
**Specs：** 已跳过同步（用户选择跳过）

**警告：**
- 归档时仍有 2 个未完成 artifacts
- 归档时仍有 3 个未完成任务
- Delta spec 同步已跳过（用户选择跳过）

如果这不是有意操作，请检查该归档。
```

**出错时输出（归档已存在）**

```
## 归档失败

**变更：** <change-name>
**目标：** openspec/changes/archive/YYYY-MM-DD-<name>/

目标归档目录已存在。

**选项：**
1. 重命名现有归档
2. 如果它是重复归档，则删除现有归档
3. 等到其他日期再归档
```

**防护规则**
- 如果未提供变更名称，始终提示用户选择
- 使用 artifact graph（`openspec status --json`）检查完成状态
- 不因警告阻止归档，只告知并确认
- 移动到归档目录时保留 `.openspec.yaml`（它会随目录一起移动）
- 清楚显示发生了什么
- 如果请求同步，使用 Skill tool 调用 `openspec-sync-specs`（agent 驱动）
- 如果存在 delta specs，始终先运行同步评估并显示合并摘要，再提示用户
