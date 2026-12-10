// The topic determines the color, so the same tag keeps its tone across pages.
const groups = {
  sky: ['react', '前端', 'javascript', 'hooks', 'git', '版本控制', '团队协作', '开发工具', 'astro', '静态网站', 'web开发', 'docker', '容器化', 'devops', '部署', 'nginx', '服务器', 'web服务器', '反向代理', 'python', '环境管理', 'typescript', '代码质量', '编程'],
  lilac: ['cnn', '神经网络', 'claude code', 'ai工具', '机器学习', '人工智能'],
  rose: ['咖啡', '生活', '随笔', '阅读', '书单', '春天', '季节', '摄影', '感悟'],
} as const;

type TagTone = keyof typeof groups | 'neutral';
const tones = new Map<string, TagTone>();
for (const tone of Object.keys(groups) as Array<keyof typeof groups>) {
  for (const tag of groups[tone]) tones.set(tag, tone);
}

export function tagTone(label: string): TagTone {
  return tones.get(label.trim().toLowerCase()) ?? 'neutral';
}
