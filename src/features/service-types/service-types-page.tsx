import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { servicePriceUnit } from '@/shared/lib/labels'
import type { ServiceType } from '@/shared/types/api'
import { Badge, Button, Card, ConfirmDialog, ErrorState, Heading, PageHeader, Skeleton, Text, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useAllServiceTypes, useUpdateServiceType } from './api'
import { ServiceTypeFormDialog } from './service-type-form'

export function ServiceTypesPage() {
  const query = useAllServiceTypes()
  const updateType = useUpdateServiceType()
  const { push } = useToast()
  const [form, setForm] = useState<{ serviceType?: ServiceType } | null>(null)
  const [deactivating, setDeactivating] = useState<ServiceType | null>(null)
  useDocumentTitle('Service types')

  const types = query.data ?? []

  function setActive(type: ServiceType, isActive: boolean) {
    updateType.mutate(
      { code: type.code, input: { isActive } },
      {
        onSuccess: () => {
          push({ title: isActive ? `${type.name} is active` : `${type.name} is inactive` })
          setDeactivating(null)
        },
        onError: (error) =>
          push({
            title: 'Couldn’t update the service type',
            description: error instanceof ApiError ? error.message : undefined,
            tone: 'error',
          }),
      },
    )
  }

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Service types"
        description="The services sitters can offer."
        actions={
          <Button icon={<Plus size={16} />} disabled={!query.data} onClick={() => setForm({})}>
            Add type
          </Button>
        }
      />
      {query.isLoading ? (
        <Skeleton height="8rem" />
      ) : query.isError ? (
        <ErrorState message="We couldn’t load the service types." onRetry={() => void query.refetch()} />
      ) : (
        <div className={layout.grid}>
          {types.map((type) => (
            <Card key={type.code}>
              <div className={layout.tight}>
                <div className={layout.between}>
                  <Heading level={2}>{type.name}</Heading>
                  <Badge tone={type.isActive ? 'success' : 'neutral'}>{type.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <Text size="sm" tone="secondary">
                  {type.code}, charged {servicePriceUnit(type)}
                </Text>
                {type.description ? (
                  <Text size="sm" tone="secondary">
                    {type.description}
                  </Text>
                ) : null}
                <div className={layout.row}>
                  <Button size="sm" variant="secondary" onClick={() => setForm({ serviceType: type })}>
                    Edit
                  </Button>
                  {type.isActive ? (
                    <Button size="sm" variant="ghost" onClick={() => setDeactivating(type)}>
                      Deactivate
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" disabled={updateType.isPending} onClick={() => setActive(type, true)}>
                      Activate
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {form ? (
        <ServiceTypeFormDialog
          serviceType={form.serviceType}
          nextSortOrder={Math.min(10000, Math.max(0, ...types.map((type) => type.sortOrder)) + 10)}
          onClose={() => setForm(null)}
          onSaved={() => push({ title: form.serviceType ? 'Service type updated' : 'Service type added' })}
        />
      ) : null}
      <ConfirmDialog
        open={deactivating != null}
        onOpenChange={(open) => {
          if (!open) setDeactivating(null)
        }}
        title={`Deactivate ${deactivating?.name ?? 'this type'}?`}
        description="Owners won’t find or book it, and sitters can’t add it. Existing bookings stay as they are. You can activate it again."
        confirmLabel="Deactivate"
        loading={updateType.isPending}
        onConfirm={() => {
          if (deactivating) setActive(deactivating, false)
        }}
      />
    </div>
  )
}
