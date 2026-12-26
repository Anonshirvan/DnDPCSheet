/* PCSheet  Copyright (C) 2026 PCSheet contributors
SPDX-License-Identifier: GPL-3.0-only
You may redistribute and modify this file under the GNU General Public
License, version 3 only, as published by the Free Software Foundation.
There is NO WARRANTY. See LICENSE for details.
Modified 2026-12-26 for PCSheet 0.9.0-beta.5. */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import { applyRepair, DamagedRecord, loadSheet, resetDamaged } from './storage'

const root = createRoot(document.getElementById('root')!)

export function Recovery({ error }: { error: unknown }) {
  const damaged = error instanceof DamagedRecord ? error : null
  const download = () => {
    if (!damaged) return
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(new Blob([damaged.raw], { type: 'application/json' }))
    anchor.download = 'pcsheet-' + damaged.key + '-original.json'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
  }
  const repair = async () => {
    if (!damaged?.repair || !confirm(damaged.repair.preview + '将备份原始记录后再写入。继续吗？')) return
    try {
      await applyRepair(damaged)
      location.reload()
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : '修复失败，原始数据未更改。')
    }
  }
  const reset = async () => {
    if (!damaged || !confirm('仅重置无法读取的数据？请先导出原始文件。')) return
    try {
      await resetDamaged(damaged.key)
      location.reload()
    } catch (cause) {
      alert(cause instanceof Error ? cause.message : '重置失败，请检查浏览器存储权限和可用空间。')
    }
  }
  return <main className="storage-alert" role="alert">
    <strong>暂时无法打开角色卡，未自动覆盖原数据。</strong>
    <p>{error instanceof Error ? error.message : '本地存储不可用'}</p>
    <p>请检查浏览器存储权限和可用空间，关闭其他角色卡页面后重试。</p>
    <button onClick={() => location.reload()}>重试</button>
    {damaged && <>
      <p>{damaged.detail}</p>
      <button onClick={download}>导出原始数据</button>
      {damaged.repair && <>
        <p>{damaged.repair.preview}建议先导出原始数据。</p>
        <button onClick={repair}>{damaged.repair.label}</button>
      </>}
      <button onClick={reset}>重置{damaged.key === 'character' ? '角色' : '书库'}</button>
    </>}
  </main>
}

loadSheet().then(
  initial => root.render(<StrictMode><App initial={initial} /></StrictMode>),
  error => root.render(<Recovery error={error} />),
)
