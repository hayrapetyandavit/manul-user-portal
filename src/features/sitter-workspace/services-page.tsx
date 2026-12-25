import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ServiceIcon, useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { money } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit } from '@/shared/lib/labels'
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Heading, PageHeader, Skeleton, Text, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDeleteSitterService, useSitterService, useSitterServices } from './api'
import { ServiceFormDialog } from './service-form'
import type { ServiceFormValues } from './service-schema'

export function ServicesPage() {
  const query = useSitterServices()
  const serviceTypes = useServiceTypes()
  const deleteService = useDeleteSitterService()
  const { push } = useToast()
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const serviceQuery = useSitterService(editingId)
  useDocumentTitle('Services')

  const services = query.data ?? []
  const takenTypes = services.map((service) => service.type)
  const allTaken = serviceTypes.data?.every((type) => takenTypes.includes(type.code)) ?? false
  const editing = serviceQuery.data

  const initialValues: ServiceFormValues | undefined = editing
    ? {
        type: editing.type,
        petTypes: editing.petTypes,
        price: String(editing.price),
        durationMin: editing.durationMin != null ? String(editing.durationMin) : '',
        description: editing.description ?? '',
      }
    : undefined

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Services"
        description="Each type can be offered once. Price is what owners are charged."
        actions={
          <Button icon={<Plus size={16} />} onClick={() => setCreating(true)} disabled={allTaken}>
            Add service
          </Button>
        }
      />
      {query.isLoading ? (
        <Skeleton height="8rem" />
      ) : query.isError ? (
        <ErrorState message="We couldn’t load your services." onRetry={() => void query.refetch()} />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add the first service owners can book."
          action={<Button onClick={() => setCreating(true)}>Add service</Button>}
        />
      ) : (
        <div className={layout.grid}>
          {services.map((service) => (
            <Card key={service.id}>
              <div className={layout.tight}>
                <div className={layout.media}>
                  <ServiceIcon type={service.serviceType} />
                  <div className={layout.mediaCopy}>
                    <Heading level={2}>{service.serviceType.name}</Heading>
                    <Text size="sm" tone="secondary">
                      {money(service.price)} {servicePriceUnit(service.serviceType)}
                      {service.durationMin ? `, ${service.durationMin} min` : ''}
                    </Text>
                  </div>
                </div>
                <div className={layout.row}>
                  {service.serviceType.isActive ? null : <Badge tone="warning">Unavailable</Badge>}
                  {service.petTypes.map((type) => (
                    <Badge key={type}>{petTypeLabel[type]}</Badge>
                  ))}
                </div>
                {service.serviceType.isActive ? null : (
                  <Text size="sm" tone="secondary">
                    This service type was turned off, so owners can’t find or book it. Existing bookings stay as they are.
                  </Text>
                )}
                {service.description ? (
                  <Text size="sm" tone="secondary">
                    {service.description}
                  </Text>
                ) : null}
                <div className={layout.row}>
                  <Button size="sm" variant="secondary" onClick={() => setEditingId(service.id)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="dangerQuiet" onClick={() => setDeletingId(service.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {creating ? (
        <ServiceFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setCreating(false)
          }}
          takenTypes={takenTypes}
          onSaved={() => push({ title: 'Service added' })}
        />
      ) : null}
      {editingId != null && initialValues ? (
        <ServiceFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditingId(null)
          }}
          serviceId={editingId}
          initialValues={initialValues}
          currentType={editing?.serviceType}
          takenTypes={takenTypes}
          onSaved={() => push({ title: 'Service updated' })}
        />
      ) : null}
      <ConfirmDialog
        open={deletingId != null}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null)
        }}
        title="Delete this service?"
        description="Owners won’t be able to book it. Past bookings stay as they are."
        confirmLabel="Delete service"
        loading={deleteService.isPending}
        onConfirm={() => {
          if (deletingId == null) return
          deleteService.mutate(deletingId, {
            onSuccess: () => {
              push({ title: 'Service deleted' })
              setDeletingId(null)
            },
            onError: (error) =>
              push({
                title: 'Couldn’t delete service',
                description: error instanceof ApiError ? error.message : undefined,
                tone: 'error',
              }),
          })
        }}
      />
    </div>
  )
}
