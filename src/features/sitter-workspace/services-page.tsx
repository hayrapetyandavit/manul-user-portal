import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { money } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit, serviceTypeLabel } from '@/shared/lib/labels'
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, PageHeader, Skeleton, Text, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDeleteSitterService, useSitterService, useSitterServices } from './api'
import { ServiceFormDialog } from './service-form'
import type { ServiceFormValues } from './service-schema'

export function ServicesPage() {
  const query = useSitterServices()
  const deleteService = useDeleteSitterService()
  const { push } = useToast()
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const serviceQuery = useSitterService(editingId)
  useDocumentTitle('Services')

  const services = query.data ?? []
  const takenTypes = services.map((service) => service.type)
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
          <Button icon={<Plus size={16} />} onClick={() => setCreating(true)} disabled={takenTypes.length >= 4}>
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
          description="Add walking, daycare, a home visit, or an overnight stay."
          action={<Button onClick={() => setCreating(true)}>Add service</Button>}
        />
      ) : (
        <div className={layout.grid}>
          {services.map((service) => (
            <Card key={service.id}>
              <div className={layout.stack}>
                <div className={layout.between}>
                  <Text weight="semibold">{serviceTypeLabel[service.type]}</Text>
                  <Text weight="semibold">{money(service.price)} {servicePriceUnit[service.type]}</Text>
                </div>
                <div className={layout.row}>
                  {service.petTypes.map((type) => (
                    <Badge key={type}>{petTypeLabel[type]}</Badge>
                  ))}
                  {service.durationMin ? <Badge tone="neutral">{service.durationMin} min</Badge> : null}
                </div>
                {service.description ? (
                  <Text size="sm" tone="secondary">
                    {service.description}
                  </Text>
                ) : null}
                <div className={layout.row}>
                  <Button size="sm" variant="secondary" onClick={() => setEditingId(service.id)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeletingId(service.id)}>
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
