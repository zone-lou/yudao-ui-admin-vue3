/** Keep independent dispatches; suppress only the exact task replaced by a recovery. */
export const selectOpinionTasks = (nodes: any[]) => {
  const rows = (nodes || []).flatMap((node) => (node.tasks || []).map((task: any) => ({ node, task })))
  const byId = new Map(rows.filter(({ task }) => task.id).map((row) => [String(row.task.id), row]))
  const replaced = new Set<string>()
  for (const { node, task } of rows) {
    if (!task.restoredFromTaskId) continue
    const source = byId.get(String(task.restoredFromTaskId))
    // The server supplies the relationship. Also guard against cross-node/person mismatches.
    if (source && source.task.id !== task.id
      && String(source.task.taskDefinitionKey || source.node.id) === String(task.taskDefinitionKey || node.id)
      && source.task.assigneeUser?.id != null && task.assigneeUser?.id != null
      && String(source.task.assigneeUser.id) === String(task.assigneeUser.id)) {
      replaced.add(String(source.task.id))
    }
  }
  return rows.filter(({ task }) => !replaced.has(String(task.id))
    && (task.status == null || task.status === 2))
}

/**
 * Collect all task IDs whose attachments belong to the given task,
 * including tasks replaced along a withdrawal/recovery (restoredFromTaskId) chain.
 */
export const collectTaskAttachmentIds = (
  nodes: any[],
  targetTask: any,
  fallbackNodeId?: string
): string[] => {
  const ids = new Set<string>()
  const addId = (val: unknown) => {
    if (val !== undefined && val !== null && String(val) !== '') {
      ids.add(String(val))
    }
  }
  if (!targetTask) return []
  addId(targetTask.id)
  for (const extra of targetTask.attachmentTaskIds || []) {
    addId(extra)
  }

  const rows = (nodes || []).flatMap((node) =>
    (node.tasks || []).map((task: any) => ({ node, task }))
  )
  const byId = new Map(
    rows.filter(({ task }) => task?.id != null).map((row) => [String(row.task.id), row])
  )

  let cursor = targetTask
  let cursorNodeId = String(targetTask.taskDefinitionKey || fallbackNodeId || '')
  while (cursor?.restoredFromTaskId) {
    const source = byId.get(String(cursor.restoredFromTaskId))
    if (!source || String(source.task.id) === String(cursor.id)) break
    const sourceNodeId = String(source.task.taskDefinitionKey || source.node?.id || '')
    const sameNode = !cursorNodeId || !sourceNodeId || cursorNodeId === sourceNodeId
    const sameAssignee =
      cursor.assigneeUser?.id == null ||
      source.task.assigneeUser?.id == null ||
      String(cursor.assigneeUser.id) === String(source.task.assigneeUser.id)
    if (!sameNode || !sameAssignee) break
    const sourceId = String(source.task.id)
    if (ids.has(sourceId)) break
    addId(sourceId)
    for (const extra of source.task.attachmentTaskIds || []) {
      addId(extra)
    }
    cursor = source.task
    cursorNodeId = sourceNodeId
  }

  return Array.from(ids)
}

/** Collect attachment task IDs for the currently active taskId (including recovered source tasks). */
export const collectActiveTaskAttachmentIds = (nodes: any[], taskId?: string): string[] => {
  if (!taskId) return []
  for (const node of nodes || []) {
    for (const task of node.tasks || []) {
      if (String(task?.id) === String(taskId)) {
        return collectTaskAttachmentIds(nodes, task, node.id)
      }
    }
  }
  return [String(taskId)]
}
