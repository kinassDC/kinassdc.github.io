export function topicLabel(category: string, tags: string[] = []) {
  const keys = new Set(tags.map(tag => tag.toLowerCase()));
  if (category === '生活') return '生活随笔';
  if (['cnn', '神经网络', 'ai工具', 'claude code'].some(tag => keys.has(tag))) return 'AI 与模型';
  if (['python', '环境管理', 'git', 'astro', 'docker'].some(tag => keys.has(tag))) return '开发工具';
  return category;
}
