import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAuth } from '@/features/auth/use-auth'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError, api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import { applyApiErrors } from '@/shared/lib/form-errors'
import type { UpdateUserInput, UserMe } from '@/shared/types/api'
import { Alert, Button, Card, ConfirmDialog, Field, Heading, Input, PageHeader, Text, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useMutation, useQueryClient } from '@tanstack/react-query'

const accountSchema = z.object({
  firstName: z.string().trim().max(80, 'Keep this under 80 characters'),
  lastName: z.string().trim().max(80, 'Keep this under 80 characters'),
})

type AccountValues = z.infer<typeof accountSchema>

export function AccountPage() {
  const { user, signOut } = useAuth()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = useState(false)
  useDocumentTitle('Account')

  const form = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
    },
  })

  useEffect(() => {
    form.reset({
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
    })
  }, [form, user?.firstName, user?.lastName])

  const updateAccount = useMutation({
    mutationFn: (input: UpdateUserInput) => api.patch<UserMe>('/users/me', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me })
    },
  })

  const deleteAccount = useMutation({
    mutationFn: () => api.delete('/users/me'),
  })

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader title="Account" description="Your name is what sitters and owners see." />
      <Card>
        <form
          className={layout.form}
          onSubmit={form.handleSubmit(async (values) => {
            try {
              await updateAccount.mutateAsync({
                firstName: values.firstName,
                lastName: values.lastName,
              })
              push({ title: 'Account saved' })
            } catch (error) {
              applyApiErrors(error, form.setError, ['firstName', 'lastName'])
            }
          })}
        >
          {form.formState.errors.root?.message ? <Alert tone="error">{form.formState.errors.root.message}</Alert> : null}
          <Field label="Email" htmlFor="account-email">
            <Input id="account-email" value={user?.email ?? ''} readOnly aria-readonly="true" />
          </Field>
          <div className={layout.columns}>
            <Field label="First name" htmlFor="first-name" error={form.formState.errors.firstName?.message}>
              <Input id="first-name" invalid={Boolean(form.formState.errors.firstName)} {...form.register('firstName')} />
            </Field>
            <Field label="Last name" htmlFor="last-name" error={form.formState.errors.lastName?.message}>
              <Input id="last-name" invalid={Boolean(form.formState.errors.lastName)} {...form.register('lastName')} />
            </Field>
          </div>
          <div className={layout.row}>
            <Button type="submit" loading={updateAccount.isPending}>
              Save
            </Button>
            <Button type="button" variant="secondary" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </form>
      </Card>
      <Card>
        <div className={layout.tight}>
          <Heading level={2}>Delete account</Heading>
          <Text size="sm" tone="secondary">
            This deactivates your account. You will be signed out immediately.
          </Text>
          <div>
            <Button variant="dangerQuiet" onClick={() => setConfirming(true)}>
              Delete account
            </Button>
          </div>
        </div>
      </Card>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete your account?"
        description="You will lose access to pets, bookings, and your sitter profile."
        confirmLabel="Delete account"
        loading={deleteAccount.isPending}
        onConfirm={() => {
          deleteAccount.mutate(undefined, {
            onSuccess: () => signOut(),
            onError: (error) => {
              setConfirming(false)
              push({
                title: 'Couldn’t delete account',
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
