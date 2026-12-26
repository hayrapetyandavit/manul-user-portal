import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { paths } from '@/app/router/paths'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { applyApiErrors } from '@/shared/lib/form-errors'
import { Alert, Button, ButtonLink, Card, Checkbox, ConfirmDialog, ErrorState, Field, Heading, Input, PageHeader, Skeleton, Text, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDeleteSitterProfile, useSitterProfile, useUpdateSitterProfile } from './api'
import { profileSchema, type ProfileFormValues } from './service-schema'
import { PhotosSection } from './photos-section'
import { TimeZoneField } from './time-zone-field'

export function SitterProfilePage() {
  const query = useSitterProfile()
  const updateProfile = useUpdateSitterProfile()
  const deleteProfile = useDeleteSitterProfile()
  const { push } = useToast()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  useDocumentTitle('Sitter profile')

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      description: '',
      experienceYears: '',
      city: '',
      timezone: '',
      givesMedication: false,
    },
  })

  useEffect(() => {
    if (!query.data || form.formState.isDirty) return
    form.reset({
      description: query.data.description ?? '',
      experienceYears: query.data.experienceYears != null ? String(query.data.experienceYears) : '',
      city: query.data.city ?? '',
      timezone: query.data.timezone,
      givesMedication: query.data.givesMedication,
    })
  }, [form, form.formState.isDirty, query.data])

  if (query.isLoading) return <Skeleton height="16rem" />
  if (query.isError || !query.data) {
    return <ErrorState message="We couldn’t load your sitter profile." onRetry={() => void query.refetch()} />
  }

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader
        title="Sitter profile"
        description="Owners read this before they request you."
        actions={
          <ButtonLink to={paths.sitter(query.data.userId)} variant="secondary" size="sm">
            See it as an owner
          </ButtonLink>
        }
      />
      <PhotosSection photos={query.data.photos} />
      <Card>
        <form
          className={layout.form}
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await updateProfile.mutateAsync({
                description: values.description.trim(),
                experienceYears: values.experienceYears.trim() ? Number(values.experienceYears) : null,
                city: values.city || null,
                timezone: values.timezone,
                givesMedication: values.givesMedication,
              })
              push({ title: 'Profile saved' })
            } catch (error) {
              applyApiErrors(error, form.setError, ['description', 'experienceYears', 'city', 'timezone'])
            }
          })}
        >
          {form.formState.errors.root?.message ? <Alert tone="error">{form.formState.errors.root.message}</Alert> : null}
          <Field label="Bio" htmlFor="profile-bio">
            <Textarea id="profile-bio" {...form.register('description')} />
          </Field>
          <Field label="Years of experience" htmlFor="profile-years" error={form.formState.errors.experienceYears?.message}>
            <Input id="profile-years" inputMode="numeric" {...form.register('experienceYears')} />
          </Field>
          <Field label="City" htmlFor="profile-city" hint="Owners search by city." error={form.formState.errors.city?.message}>
            <Input id="profile-city" autoComplete="address-level2" {...form.register('city')} />
          </Field>
          <Controller
            control={form.control}
            name="givesMedication"
            render={({ field }) => (
              <Checkbox
                id="profile-medication"
                label="I can give pets their medication"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <TimeZoneField id="profile-timezone" error={form.formState.errors.timezone?.message} {...form.register('timezone')} />
          <div>
            <Button type="submit" loading={updateProfile.isPending}>
              Save profile
            </Button>
          </div>
        </form>
      </Card>
      <Card>
        <div className={layout.tight}>
          <Heading level={2}>Stop sitting</Heading>
          <Text size="sm" tone="secondary">
            Deletes your sitter profile and services. Existing bookings stay in history.
          </Text>
          <div>
            <Button variant="dangerQuiet" onClick={() => setConfirming(true)}>
              Delete sitter profile
            </Button>
          </div>
        </div>
      </Card>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete your sitter profile?"
        description="Owners will no longer be able to book you."
        confirmLabel="Delete profile"
        loading={deleteProfile.isPending}
        onConfirm={() => {
          deleteProfile.mutate(undefined, {
            onSuccess: () => {
              push({ title: 'Sitter profile deleted' })
              navigate(paths.home)
            },
            onError: (error) => {
              setConfirming(false)
              push({
                title: 'Couldn’t delete profile',
                description: error instanceof ApiError ? error.message : undefined,
                tone: 'error',
              })
            },
          })
        }}
      />
    </div>
  )
}
