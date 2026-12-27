import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { blankToUndefined, experienceLabel, money } from '@/shared/lib/format'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import {
  Alert,
  Button,
  Card,
  Checkbox,
  DescriptionList,
  Field,
  Input,
  PageHeader,
  Stepper,
  Text,
  Textarea,
  useToast,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateSitterProfile, useCreateSitterService } from './api'
import { ServiceFormDialog } from './service-form'
import { profileSchema, type ProfileFormValues, type ServiceFormValues } from './service-schema'
import { TimeZoneField } from './time-zone-field'

export function BecomeSitterPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const createProfile = useCreateSitterProfile()
  const createService = useCreateSitterService()
  const serviceTypes = useServiceTypes()
  const { push } = useToast()
  const [step, setStep] = useState(0)
  const [profileDraft, setProfileDraft] = useState<ProfileFormValues>(() => ({
    description: '',
    experienceYears: '',
    city: '',
    timezone: deviceTimeZone(),
    givesMedication: false,
  }))
  const [serviceDraft, setServiceDraft] = useState<ServiceFormValues | null>(null)
  const [serviceOpen, setServiceOpen] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)
  useDocumentTitle('Become a sitter')

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: profileDraft,
  })

  const draftTypeName = serviceTypes.data?.find((type) => type.code === serviceDraft?.type)?.name ?? serviceDraft?.type

  if (user?.sitterProfile) return <Navigate to={paths.sitterProfile} replace />

  async function publish() {
    if (!serviceDraft) return
    setPublishError(null)
    try {
      await createProfile.mutateAsync({
        description: blankToUndefined(profileDraft.description),
        experienceYears: profileDraft.experienceYears.trim() ? Number(profileDraft.experienceYears) : undefined,
        timezone: profileDraft.timezone,
        givesMedication: profileDraft.givesMedication,
        city: blankToUndefined(profileDraft.city),
      })
      try {
        await createService.mutateAsync({
          type: serviceDraft.type,
          petTypes: serviceDraft.petTypes,
          price: Number(serviceDraft.price),
          durationMin: serviceDraft.durationMin.trim() ? Number(serviceDraft.durationMin) : undefined,
          description: blankToUndefined(serviceDraft.description),
        })
      } catch (error) {
        push({
          title: 'Profile created, service was not',
          description: error instanceof ApiError ? error.message : 'Add the service from your workspace.',
          tone: 'error',
        })
        navigate(paths.sitterServices)
        return
      }
      push({ title: 'Your profile is live', description: 'Add a few photos next. Owners look at them first.' })
      navigate(paths.sitterProfile)
    } catch (error) {
      setPublishError(error instanceof ApiError ? error.message : 'Couldn’t create your sitter profile.')
    }
  }

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader title="Become a sitter" description="Three short steps. You can edit everything later." />
      <Stepper steps={['Profile', 'Service', 'Review']} current={step} />
      {step === 0 ? (
        <Card>
          <form
            className={layout.form}
            onSubmit={form.handleSubmit((values) => {
              setProfileDraft(values)
              setStep(1)
            })}
          >
            <Field label="Bio" htmlFor="sitter-bio" hint="What you’re comfortable caring for.">
              <Textarea id="sitter-bio" {...form.register('description')} />
            </Field>
            <Field
              label="Years of experience"
              htmlFor="sitter-years"
              error={form.formState.errors.experienceYears?.message}
            >
              <Input id="sitter-years" inputMode="numeric" {...form.register('experienceYears')} />
            </Field>
            <Field
              label="City"
              htmlFor="sitter-city"
              hint="Owners search by city."
              error={form.formState.errors.city?.message}
            >
              <Input id="sitter-city" autoComplete="address-level2" {...form.register('city')} />
            </Field>
            <Controller
              control={form.control}
              name="givesMedication"
              render={({ field }) => (
                <Checkbox
                  id="sitter-medication"
                  label="I can give pets their medication"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <TimeZoneField
              id="sitter-timezone"
              error={form.formState.errors.timezone?.message}
              {...form.register('timezone')}
            />
            <div>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        </Card>
      ) : null}
      {step === 1 ? (
        <Card>
          <div className={layout.stack}>
            <Text>
              {serviceDraft
                ? `${draftTypeName}, ${money(serviceDraft.price)}`
                : 'Add the first service owners can book.'}
            </Text>
            <div className={layout.row}>
              {serviceDraft ? <Button onClick={() => setStep(2)}>Review</Button> : null}
              <Button variant={serviceDraft ? 'secondary' : 'primary'} onClick={() => setServiceOpen(true)}>
                {serviceDraft ? 'Edit service' : 'Add service'}
              </Button>
              <Button variant="ghost" onClick={() => setStep(0)}>
                Back
              </Button>
            </div>
          </div>
        </Card>
      ) : null}
      {step === 2 && serviceDraft ? (
        <Card>
          <div className={layout.stack}>
            {publishError ? <Alert tone="error">{publishError}</Alert> : null}
            <Text>{profileDraft.description.trim() || 'No bio yet.'}</Text>
            <DescriptionList
              items={[
                {
                  label: 'Experience',
                  value: experienceLabel(
                    profileDraft.experienceYears.trim() ? Number(profileDraft.experienceYears) : null,
                  ),
                },
                { label: 'First service', value: `${draftTypeName}, ${money(serviceDraft.price)}` },
                { label: 'Gives medication', value: profileDraft.givesMedication ? 'Yes' : 'No' },
                { label: 'City', value: profileDraft.city || 'Not set' },
                { label: 'Timezone', value: profileDraft.timezone },
              ]}
            />
            <div className={layout.row}>
              <Button loading={createProfile.isPending || createService.isPending} onClick={() => void publish()}>
                Publish profile
              </Button>
              <Button variant="ghost" onClick={() => setStep(1)}>
                Back
              </Button>
            </div>
          </div>
        </Card>
      ) : null}
      {serviceOpen ? (
        <ServiceFormDialog
          open
          onOpenChange={setServiceOpen}
          takenTypes={[]}
          initialValues={serviceDraft ?? undefined}
          onDraft={(values) => setServiceDraft(values)}
        />
      ) : null}
    </div>
  )
}
