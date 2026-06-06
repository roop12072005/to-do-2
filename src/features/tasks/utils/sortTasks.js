export function sortTasksByOrder(tasks) {
  return [...tasks].sort((a, b) => {
    const orderA = a.order ?? a.id
    const orderB = b.order ?? b.id
    return orderA - orderB
  })
}

export function getNextOrder(tasks) {
  if (tasks.length === 0) return 1
  return Math.max(...tasks.map((t) => t.order ?? 0)) + 1
}
