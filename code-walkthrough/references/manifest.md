# 报告输入格式

一次报告回答一个具体问题。把关键节点和转移编成 UTF-8 JSON。文件路径以仓库根目录为起点，行号从 1 开始，范围包含起止两行。脚本从指定版本提取源码和 diff。

以下是跨文件示例，文件名和行号为示意。

~~~json
{
  "title": "任务取消后的落库路径",
  "question": "取消后还能写入任务结果吗？",
  "summary": "工作线程在保存前先检查取消标志。",
  "head": "worktree",
  "nodes": [
    {"id": "check", "label": "检查取消标志", "sources": [
      {"path": "JobWorker.java", "start": 18, "end": 21, "anchor": "if (token.isCancelled()) {"}
    ]},
    {"id": "save", "label": "保存结果", "sources": [
      {"path": "JobRepository.java", "start": 30, "end": 35, "anchor": "public void save(Result result) {"}
    ]}
  ],
  "edges": [
    {"id": "save-result", "from": "check", "to": "save", "label": "通过检查后调用",
     "sources": [
       {"path": "JobWorker.java", "start": 22, "end": 22, "anchor": "repository.save(result);"}
     ]}
  ],
  "paths": [
    {"id": "success", "label": "继续执行", "start": "check", "edges": ["save-result"]}
  ]
}
~~~

- **title、question、summary** 面向读者。摘要直接显示在流程图上方，回答问题或说明目前能确认到哪一步。
- **head** 为单版本。变更报告再提供 **base**。提交值用 context 返回的完整 SHA，工作区用 worktree。
- 节点和转移都可以有 **detail**，用于写明触发条件、时序、证据边界或变更影响。点击步骤时在流程图下方显示对应详情和 **sources**。静态无法确定的关系用 **status: "unresolved"** 和具体 detail，已有调用点仍应引用。默认状态表示有源码依据。
- **sources[].side** 默认是 head，对照旧版时用 base。同一节点或转移可引用多文件或多版本，点击步骤时直接跳到第一处。左栏每个文件必须出现在默认图中至少一个节点或转移的第一处源码位置，重命名前后算作同一个文件。**anchor** 复制范围内实际一整行，可省去行首和行尾空白。
- **paths** 可省略。路径声明 **start** 节点和按顺序衔接的 **edges** ID。需要说明路径条件时可加 detail。原地结束的路径可以只有起点，循环可以重复使用转移。
- **default_path** 可指定打开时的路径 ID。省略时选第一条路径，设为 null 时直接展示全部节点与转移。走读涉及初始化或独立验证等多个阶段时，可用全部视图先交代各文件的职责。
- **id** 在各自的节点、转移或路径列表内唯一，由字母、数字、点、下划线或连字符组成。
