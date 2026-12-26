/**
 * 标题上方的小标签，按页面地址列出：[中文, 英文]。英文页面仅显示英文。
 * 标签说明该页的用途，须为简短的书面语，不得借用游戏中的名词。仅两款游戏的章节写明各自的组织：罗德岛、终末地工业。
 */
const captions: Record<string, [zh: string, en: string]> = {
  '/': ['开放标准', 'Open Standard'],
  '/apps': ['应用列表', 'App Directory'],
  '/keys': ['档案签名', 'Signatures'],
  '/guide/': ['简介', 'Overview'],
  '/guide/purpose': ['背景', 'Motivation'],
  '/guide/format': ['格式', 'Format'],
  '/guide/usage': ['建议', 'Recommendations'],
  '/guide/validate': ['校验', 'Validation'],
  '/guide/credits': ['致谢', 'Credits'],
  '/standards/akigf-v1.0/': ['标准', 'Standard'],
  '/standards/akigf-v1.0/arknights': ['罗德岛', 'Rhodes Island'],
  '/standards/akigf-v1.0/endfield': ['终末地工业', 'Endfield Industries'],
  '/contributing/': ['参与', 'Contribute'],
}

/** 未单独列出的页面，采用其所在目录的标签 */
export const captionOf = (address: string) => {
  const path = address.replace(/^\/en(?=\/)/, '')
  return captions[path] ?? captions[path.replace(/[^/]*$/, '')]
}
