/*
 * TOY.OS 自制弹窗（我流）：替代浏览器原生 alert / confirm / prompt。
 * 用法（Promise 式，任何页面随手可用）：
 *   import { toyAlert, toyConfirm, toyPrompt } from '../components/toyDialog'
 *   await toyAlert('发送失败，请稍后重试。')
 *   const ok = await toyConfirm({ title: '删除', description: '此操作不可恢复。' })
 *   const name = await toyPrompt({ title: '重命名', defaultValue: '旧名' })
 * 样式与门厅抽屉同源：奶白纸卡、细线、低饱和粉主按钮，深色模式自适应。
 */
import './toyDialog.css'

type ToyDialogOptions = {
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  defaultValue?: string
  placeholder?: string
  danger?: boolean
}

type Pending = {
  resolve: (value: string | null) => void
  options: ToyDialogOptions
  kind: 'alert' | 'confirm' | 'prompt'
}

let container: HTMLDivElement | null = null
let current: Pending | null = null
const queue: Pending[] = []

const ensureContainer = (): HTMLDivElement => {
  if (container) return container
  container = document.createElement('div')
  container.className = 'toy-dialog-root'
  document.body.appendChild(container)
  return container
}

const close = (root: HTMLElement, value: string | null) => {
  root.classList.add('toy-dialog-closing')
  window.setTimeout(() => {
    root.remove()
    if (container && !container.childElementCount) {
      container.remove()
      container = null
    }
  }, 180)
  current = null
  const next = queue.shift()
  if (next) show(next)
  return value
}

const show = (pending: Pending) => {
  current = pending
  const { options, kind, resolve } = pending
  const root = ensureContainer()
  const card = document.createElement('div')
  card.className = 'toy-dialog-card' + (options.danger ? ' toy-dialog-danger' : '')
  card.setAttribute('role', 'dialog')
  card.setAttribute('aria-modal', 'true')

  const title = document.createElement('h2')
  title.className = 'toy-dialog-title'
  title.textContent = options.title ?? (kind === 'prompt' ? '输入' : kind === 'confirm' ? '确认' : '提示')
  card.appendChild(title)

  if (options.description) {
    const desc = document.createElement('p')
    desc.className = 'toy-dialog-desc'
    desc.textContent = options.description
    card.appendChild(desc)
  }

  let input: HTMLInputElement | null = null
  if (kind === 'prompt') {
    input = document.createElement('input')
    input.className = 'toy-dialog-input'
    input.type = 'text'
    input.value = options.defaultValue ?? ''
    if (options.placeholder) input.placeholder = options.placeholder
    card.appendChild(input)
  }

  const actions = document.createElement('div')
  actions.className = 'toy-dialog-actions'
  const finish = (value: string | null) => {
    resolve(value)
    close(root, value)
  }
  if (kind !== 'alert') {
    const cancel = document.createElement('button')
    cancel.type = 'button'
    cancel.className = 'toy-dialog-btn secondary'
    cancel.textContent = options.cancelLabel ?? '取消'
    cancel.addEventListener('click', () => finish(kind === 'prompt' ? null : ''))
    actions.appendChild(cancel)
  }
  const ok = document.createElement('button')
  ok.type = 'button'
  ok.className = 'toy-dialog-btn primary' + (options.danger ? ' danger' : '')
  ok.textContent = options.confirmLabel ?? (kind === 'alert' ? '知道了' : '确认')
  ok.addEventListener('click', () => finish(kind === 'prompt' ? (input?.value ?? '') : 'ok'))
  actions.appendChild(ok)
  card.appendChild(actions)
  root.appendChild(card)

  card.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && kind !== 'alert') {
      event.stopPropagation()
      finish(kind === 'prompt' ? null : '')
    }
    if (event.key === 'Enter' && kind === 'prompt') {
      event.stopPropagation()
      finish(input?.value ?? '')
    }
  })
  input?.focus()
  input?.select()
  ok.focus()
}

const enqueue = (kind: Pending['kind'], options: ToyDialogOptions) =>
  new Promise<string | null>((resolve) => {
    const pending: Pending = { kind, options, resolve }
    if (current) queue.push(pending)
    else show(pending)
  })

export const toyAlert = (description: string, title?: string) =>
  enqueue('alert', { description, title }).then(() => undefined)

export const toyConfirm = (options: ToyDialogOptions | string) =>
  enqueue('confirm', typeof options === 'string' ? { description: options } : options).then(
    (value) => value === 'ok',
  )

export const toyPrompt = (options: ToyDialogOptions) =>
  enqueue('prompt', options).then((value) => (value === null ? null : value.trim()))
