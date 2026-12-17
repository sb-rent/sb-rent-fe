import { useState, type FormEvent } from 'react'
import { createPropertyType, updatePropertyType } from '@/api/propertyTypes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { PropertyTypeRequest, PropertyTypeResponse } from '@/types/propertyType'
import { useLanguage } from '@/i18n/LanguageProvider'

type PropertyTypeFormProps = {
  mode: 'create' | 'edit'
  propertyTypeId?: string
  initialValues?: PropertyTypeResponse
  onSuccess: () => void
  onCancel: () => void
}

type FormState = {
  code: string
  name: string
  description: string
  icon: string
  sortOrder: string
  isActive: 'true' | 'false'
}

function formStateFromPropertyType(propertyType: PropertyTypeResponse): FormState {
  return {
    code: propertyType.code,
    name: propertyType.name,
    description: propertyType.description ?? '',
    icon: propertyType.icon ?? '',
    sortOrder: propertyType.sortOrder?.toString() ?? '0',
    isActive: propertyType.isActive === false ? 'false' : 'true',
  }
}

const emptyFormState: FormState = {
  code: '',
  name: '',
  description: '',
  icon: '',
  sortOrder: '0',
  isActive: 'true',
}

function buildRequest(form: FormState): PropertyTypeRequest {
  const sortOrder = Number(form.sortOrder)
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    description: form.description.trim() || undefined,
    icon: form.icon.trim() || undefined,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    isActive: form.isActive === 'true',
  }
}

export function PropertyTypeForm({
  mode,
  propertyTypeId,
  initialValues,
  onSuccess,
  onCancel,
}: PropertyTypeFormProps) {
  const { t } = useLanguage()
  const [form, setForm] = useState<FormState>(
    initialValues ? formStateFromPropertyType(initialValues) : emptyFormState,
  )
  const [codeError, setCodeError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setApiError(null)
    setCodeError(null)
    setNameError(null)

    let hasError = false
    if (!form.code.trim()) {
      setCodeError(t('adminCodeRequired'))
      hasError = true
    }
    if (!form.name.trim()) {
      setNameError(t('adminNameRequired'))
      hasError = true
    }
    if (hasError) return

    setIsSubmitting(true)
    try {
      const body = buildRequest(form)
      if (mode === 'create') {
        await createPropertyType(body)
      } else if (propertyTypeId) {
        await updatePropertyType(propertyTypeId, body)
      }
      onSuccess()
    } catch (error) {
      const message = error instanceof Error ? error.message : t('adminError')
      setApiError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="admin-form-grid">
        <div className="admin-form-field">
          <Label htmlFor="code">{t('adminFieldCode')}</Label>
          <Input
            id="code"
            value={form.code}
            onChange={(event) => updateField('code', event.target.value)}
            aria-invalid={codeError != null}
          />
          {codeError ? <p className="admin-field-error">{codeError}</p> : null}
        </div>

        <div className="admin-form-field">
          <Label htmlFor="name">{t('adminFieldName')}</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={nameError != null}
          />
          {nameError ? <p className="admin-field-error">{nameError}</p> : null}
        </div>

        <div className="admin-form-field admin-form-field-full">
          <Label htmlFor="description">{t('adminFieldDescription')}</Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            rows={3}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="icon">{t('adminFieldIcon')}</Label>
          <Input
            id="icon"
            value={form.icon}
            onChange={(event) => updateField('icon', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="sortOrder">{t('adminFieldSortOrder')}</Label>
          <Input
            id="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={(event) => updateField('sortOrder', event.target.value)}
          />
        </div>

        <div className="admin-form-field">
          <Label htmlFor="isActive">{t('adminFieldIsActive')}</Label>
          <Select
            value={form.isActive}
            onValueChange={(value) => updateField('isActive', (value ?? 'true') as 'true' | 'false')}
          >
            <SelectTrigger id="isActive" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">{t('adminYes')}</SelectItem>
              <SelectItem value="false">{t('adminNo')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {apiError ? <p className="admin-api-error">{apiError}</p> : null}

      <div className="admin-form-actions">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('adminCancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {t('adminSave')}
        </Button>
      </div>
    </form>
  )
}
