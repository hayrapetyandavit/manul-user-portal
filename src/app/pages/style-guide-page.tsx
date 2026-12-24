import { useState } from 'react'
import { PawPrint } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  ChipToggleGroup,
  ConfirmDialog,
  DateTimeInput,
  EmptyState,
  Field,
  Heading,
  Input,
  PageHeader,
  RadioCardGroup,
  Select,
  Skeleton,
  Spinner,
  StatCard,
  Stepper,
  Switch,
  Tabs,
  Text,
  Textarea,
  useToast,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

export function StyleGuidePage() {
  const { push } = useToast()
  const [checked, setChecked] = useState(true)
  const [on, setOn] = useState(false)
  const [chips, setChips] = useState<string[]>(['DOG'])
  const [service, setService] = useState('WALKING')
  const [pet, setPet] = useState('DOG')
  const [tab, setTab] = useState('one')
  const [confirm, setConfirm] = useState(false)
  useDocumentTitle('Style guide')

  return (
    <div className={`${layout.stack} ${layout.narrow}`} style={{ margin: '0 auto', padding: '2rem 1rem 4rem' }}>
      <PageHeader
        title="Style guide"
        description="Shared components on the Manul palette. This route is only registered in development."
      />
      <Stepper steps={['Profile', 'Service', 'Review']} current={1} />
      <div className={layout.row}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="accent">Accent</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button loading>Saving</Button>
      </div>
      <div className={layout.row}>
        <Badge>Neutral</Badge>
        <Badge tone="primary">Primary</Badge>
        <Badge tone="accent">Accent</Badge>
        <Badge tone="success">Success</Badge>
        <Badge tone="warning">Warning</Badge>
        <Badge tone="error">Error</Badge>
        <Badge tone="info">Info</Badge>
      </div>
      <div className={layout.grid}>
        <StatCard label="Upcoming" value="3" hint="Pending or accepted" />
        <StatCard label="Waiting" value="1" hint="Needs an answer" />
        <StatCard label="Pets" value="2" />
      </div>
      <Card>
        <div className={layout.form}>
          <Heading level={3}>Form controls</Heading>
          <Field label="Name" htmlFor="sg-name" hint="Shown to sitters.">
            <Input id="sg-name" placeholder="Milo" />
          </Field>
          <Field label="Notes" htmlFor="sg-notes" error="This field shows an error.">
            <Textarea id="sg-notes" defaultValue="Needs a slow walk." invalid />
          </Field>
          <Field label="Type" htmlFor="sg-type">
            <Select
              id="sg-type"
              value={pet}
              onValueChange={setPet}
              options={[
                { value: 'DOG', label: 'Dog' },
                { value: 'CAT', label: 'Cat' },
              ]}
            />
          </Field>
          <Field label="When" htmlFor="sg-when">
            <DateTimeInput id="sg-when" />
          </Field>
          <Checkbox label="Neutered or spayed" checked={checked} onCheckedChange={setChecked} />
          <Switch label="Available this week" hint="A simple on or off." checked={on} onCheckedChange={setOn} />
          <ChipToggleGroup
            label="Pets"
            value={chips}
            onChange={setChips}
            options={[
              { value: 'DOG', label: 'Dog' },
              { value: 'CAT', label: 'Cat' },
            ]}
          />
          <RadioCardGroup
            name="sg-service"
            label="Service"
            value={service}
            onChange={setService}
            options={[
              { value: 'WALKING', label: 'Walking', description: 'A walk outside the home' },
              { value: 'DAYCARE', label: 'Daycare', description: 'Daytime care' },
            ]}
          />
          <Button
            onClick={() => push({ title: 'Saved', description: 'This is a toast.' })}
          >
            Show toast
          </Button>
        </div>
      </Card>
      <Tabs
        label="Example tabs"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'one', label: 'As owner' },
          { value: 'two', label: 'As sitter' },
        ]}
      />
      <Alert tone="info" title="Open request">
        Sitters can’t browse these yet.
      </Alert>
      <Alert tone="error">Something went wrong.</Alert>
      <Spinner label="Loading example" />
      <Skeleton height="3rem" />
      <EmptyState
        icon={<PawPrint size={20} />}
        title="No pets yet"
        description="Empty states always offer a next step."
        action={
          <Button variant="secondary" onClick={() => setConfirm(true)}>
            Confirm
          </Button>
        }
      />
      <Text tone="muted" size="sm">
        Focus rings, status colors, and type all come from tokens.css.
      </Text>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Confirm this?"
        description="A destructive action always asks first."
        onConfirm={() => setConfirm(false)}
      />
    </div>
  )
}
