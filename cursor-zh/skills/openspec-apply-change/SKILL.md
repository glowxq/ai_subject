---
name: openspec-apply-change
description: 实现 OpenSpec 变更中的任务。当用户想开始实现、继续实现或逐项处理任务时使用。
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
  generatedBy: "1.3.1"
---

实现 OpenSpec 变更中的任务。

**输入**：可选指定一个变更名称。如果省略，检查是否能从对话上下文推断。如果含糊或有歧义，你必须提示用户从可用变更中选择。

**步骤**

1. **选择变更**

   如果提供了名称，就使用它。否则：
   - 如果用户在对话上下文中提到了某个变更，则从上下文推断
   - 如果只有一个活跃变更，则自动选择
   - 如果存在歧义，运行 `openspec list --json` 获取可用变更，并使用 **AskUserQuestion tool** 让用户选择

   始终告知："Using change: <name>"，并说明如何覆盖选择（例如 `/opsx:apply <other>`）。

2. **检查状态以理解 schema**
   ```bash
   openspec status --change "<name>" --json
   ```
   解析 JSON 以理解：
   - `schemaName`：正在使用的工作流（例如 `"spec-driven"`）
   - 哪个 artifact 包含任务（对 spec-driven 通常是 `"tasks"`，其他情况以 status 为准）

3. **获取 apply 指令**

   ```bash
   openspec instructions apply --change "<name>" --json
   ```

   这会返回：
   - `contextFiles`：artifact ID 到具体文件路径数组的映射（随 schema 而变，可能是 proposal/specs/design/tasks，也可能是 spec/tests/implementation/docs）
   - 进度（总数、已完成、剩余）
   - 带状态的任务列表
   - 基于当前状态生成的动态指令

   **处理状态：**
   - 如果 `state: "blocked"`（缺少 artifacts）：显示消息，建议使用 openspec-continue-change
   - 如果 `state: "all_done"`：表示祝贺，并建议归档
   - 否则：继续实现

4. **读取上下文文件**

   读取 apply 指令输出中 `contextFiles` 下列出的每一个文件路径。
   文件取决于正在使用的 schema：
   - **spec-driven**：proposal、specs、design、tasks
   - 其他 schemas：遵循 CLI 输出中的 contextFiles

5. **显示当前进度**

   显示：
   - 正在使用的 schema
   - 进度：`"N/M tasks complete"`
   - 剩余任务概览
   - CLI 返回的动态指令

6. **实现任务（循环直到完成或阻塞）**

   对每个待处理任务：
   - 显示当前正在处理哪个任务
   - 完成所需的代码修改
   - 保持改动最小且聚焦
   - 在 tasks 文件中将任务标记为完成：`- [ ]` → `- [x]`
   - 继续下一个任务

   **在以下情况暂停：**
   - 任务不清楚 → 请求澄清
   - 实现过程中发现设计问题 → 建议更新 artifacts
   - 遇到错误或阻塞 → 报告并等待指导
   - 用户打断

7. **完成或暂停时显示状态**

   显示：
   - 本次会话完成的任务
   - 总体进度：`"N/M tasks complete"`
   - 如果全部完成：建议归档
   - 如果暂停：说明原因并等待指导

**实现过程中的输出**

```
## 正在实现：<change-name>（schema: <schema-name>）

正在处理任务 3/7：<task description>
[...正在实现...]
✓ 任务完成

正在处理任务 4/7：<task description>
[...正在实现...]
✓ 任务完成
```

**完成时输出**

```
## 实现完成

**变更：** <change-name>
**Schema：** <schema-name>
**进度：** 7/7 tasks complete ✓

### 本次会话完成
- [x] Task 1
- [x] Task 2
...

所有任务都已完成！可以归档此变更。
```

**暂停时输出（遇到问题）**

```
## 实现已暂停

**变更：** <change-name>
**Schema：** <schema-name>
**进度：** 4/7 tasks complete

### 遇到的问题
<description of the issue>

**选项：**
1. <option 1>
2. <option 2>
3. 其他方式

你想怎么处理？
```

**防护规则**
- 持续推进任务，直到完成或被阻塞
- 开始前始终读取上下文文件（来自 apply 指令输出）
- 如果任务有歧义，先暂停并询问，不要实现
- 如果实现暴露出问题，暂停并建议更新 artifacts
- 保持代码改动最小，并限定在每个任务的范围内
- 完成每个任务后立即更新任务复选框
- 遇到错误、阻塞或不清楚的需求时暂停，不要猜测
- 使用 CLI 输出中的 contextFiles，不要假设具体文件名

**流式工作流集成**

此技能支持“对变更执行动作”的模型：

- **可随时调用**：所有 artifacts 尚未完成前（只要已有 tasks）、部分实现之后、与其他动作交错进行时
- **允许更新 artifacts**：如果实现暴露出设计问题，建议更新 artifacts；不要锁死在阶段里，要灵活推进
