import { useId, useRef, type KeyboardEvent } from 'react'
import { cn } from '../../../lib/cn'
import type { RedactionModelOption } from './types'

export const DEFAULT_REDACTION_MODELS: readonly RedactionModelOption[] = [
  {
    id: 'litura-17m',
    label: 'Litura 17M',
    description: 'Fast check for everyday correspondence and short documents.',
    sizeMb: 42.4,
    fp16SizeMb: 31.8,
  },
  {
    id: 'litura-32m',
    label: 'Litura 32M',
    description: 'More thorough check for longer or unusually formatted files.',
    sizeMb: 78.2,
    fp16SizeMb: 58.6,
  },
]

export type ModelRuntime = 'checking' | 'webgpu' | 'wasm'

export type RedactionModelRuntime = ModelRuntime

const runtimeLabels: Record<ModelRuntime, string> = {
  checking: 'Checking on-device runtime…',
  webgpu: 'On-device WebGPU (FP16)',
  wasm: 'On-device WASM (INT8)',
}

export interface RedactionModelPickerProps {
  value: string
  onChange: (modelId: string) => void
  models?: readonly RedactionModelOption[]
  runtime?: ModelRuntime
  runtimeLabel?: string
  disabled?: boolean
  label?: string
  className?: string
}

export function RedactionModelPicker({
  value,
  onChange,
  models = DEFAULT_REDACTION_MODELS,
  runtime = 'webgpu',
  runtimeLabel,
  disabled = false,
  label = 'Detection model',
  className,
}: RedactionModelPickerProps) {
  const labelId = useId()
  const refs = useRef(new Map<string, HTMLButtonElement>())
  const selected = models.find((model) => model.id === value)
  const tabbable = selected && !disabled ? selected.id : models[0]?.id

  const move = (event: KeyboardEvent<HTMLButtonElement>, currentId: string) => {
    if (
      ![
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
      ].includes(event.key)
    ) {
      return
    }
    if (models.length === 0) return
    event.preventDefault()
    const index = models.findIndex((model) => model.id === currentId)
    let nextIndex = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1 + models.length) % models.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + models.length) % models.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = models.length - 1
    }
    const next = models[nextIndex]
    if (!next || disabled) return
    onChange(next.id)
    refs.current.get(next.id)?.focus()
  }

  return (
    <div className={cn('rd-model-picker', className)}>
      <div className="rd-model-picker__head">
        <span id={labelId} className="rd-model-picker__label">
          {label}
        </span>
        <span className="rd-model-picker__runtime">
          {runtimeLabel ?? runtimeLabels[runtime]}
        </span>
      </div>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="rd-model-picker__grid"
      >
        {models.map((model) => {
          const checked = model.id === value
          const sizeMb =
            runtime === 'webgpu' &&
            model.fp16SizeMb !== undefined &&
            (model.webgpuDtype === undefined || model.webgpuDtype === 'fp16')
              ? model.fp16SizeMb
              : model.sizeMb
          return (
            <button
              key={model.id}
              ref={(node) => {
                if (node) refs.current.set(model.id, node)
                else refs.current.delete(model.id)
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={disabled}
              tabIndex={model.id === tabbable ? 0 : -1}
              className={cn('rd-model-option', checked && 'is-selected')}
              onClick={() => onChange(model.id)}
              onKeyDown={(event) => move(event, model.id)}
            >
              <span className="rd-model-option__top">
                <span className="rd-model-option__name">{model.label}</span>
                <span className="rd-model-option__size">
                  {sizeMb.toFixed(1)} MB
                </span>
              </span>
              <span className="rd-model-option__description">
                {model.description}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
