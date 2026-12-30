import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TabList, TabPanel, Tabs } from './Tabs.tsx'

function Example() {
  const [value, setValue] = useState('one')
  return (
    <Tabs value={value} onChange={setValue}>
      <TabList
        label="Panels"
        tabs={[
          { value: 'one', label: 'One' },
          { value: 'two', label: 'Two' },
          { value: 'three', label: 'Three' },
        ]}
      />
      <TabPanel value="one">First panel</TabPanel>
      <TabPanel value="two">Second panel</TabPanel>
      <TabPanel value="three">Third panel</TabPanel>
    </Tabs>
  )
}

const tab = (name: string) => page.getByRole('tab', { name })

describe('Tabs', () => {
  it('moves focus with the arrow keys, without opening a panel', async () => {
    await render(<Example />)
    await userEvent.tab()
    await expect.element(tab('One')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(tab('Two')).toHaveFocus()
    await expect.element(page.getByText('First panel')).toBeVisible()
  })

  it('opens the focused tab with Enter', async () => {
    await render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    await expect.element(page.getByText('Second panel')).toBeVisible()
  })

  it('keeps a panel in the page after another one opens', async () => {
    await render(<Example />)
    await tab('Two').click()
    await expect.element(page.getByText('First panel')).toBeInTheDocument()
    await expect.element(page.getByText('First panel')).not.toBeVisible()
  })
})
