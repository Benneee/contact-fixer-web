import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

import App from './App.vue'
import FileUpload from './components/FileUpload.vue'

// All names and numbers are made up.
async function load(content: string) {
  const wrapper = mount(App)
  wrapper.getComponent(FileUpload).vm.$emit('select', new File([content], 'contacts.vcf'))

  return wrapper
}

describe('App', () => {
  it('shows the app name', () => {
    expect(mount(App).get('h1').text()).toBe('Contact Fixer')
  })

  it('previews changes and numbers to check by hand', async () => {
    const wrapper = await load(
      'BEGIN:VCARD\r\nFN:Ada Example\r\nTEL:0803 123 4567\r\nTEL:080312345\r\nEND:VCARD\r\n',
    )

    await vi.waitFor(() => expect(wrapper.find('.changes').exists()).toBe(true))

    expect(wrapper.get('.changes tbody').text()).toContain('Ada Example')
    expect(wrapper.get('.changes tbody').text()).toContain('+2348031234567')
    expect(wrapper.get('.review tbody').text()).toContain('080312345')
    expect(wrapper.get('aside button').text()).toBe('Download')
    expect(wrapper.get('#download-name').text()).toContain('contacts_fixed.vcf')
    expect(wrapper.get('aside').text()).toContain('1 to change')
    expect(wrapper.get('aside a').attributes('href')).toBe('#check-by-hand')
    expect(wrapper.find('#check-by-hand').exists()).toBe(true)
  })

  it('shows a loading bar until the results are ready', async () => {
    const wrapper = await load('BEGIN:VCARD\r\nTEL:08031234567\r\nEND:VCARD\r\n')

    expect(wrapper.find('progress').exists()).toBe(true)
    expect(wrapper.find('.changes').exists()).toBe(false)

    await vi.waitFor(() => expect(wrapper.find('.changes').exists()).toBe(true))
    expect(wrapper.find('progress').exists()).toBe(false)
  })

  it('clears the results and returns focus to the file picker', async () => {
    const wrapper = mount(App, { attachTo: document.body })
    const file = new File(['BEGIN:VCARD\r\nTEL:08031234567\r\nEND:VCARD\r\n'], 'contacts.vcf')
    wrapper.getComponent(FileUpload).vm.$emit('select', file)
    await vi.waitFor(() => expect(wrapper.find('.changes').exists()).toBe(true))

    await wrapper.get('.checked button').trigger('click')

    expect(wrapper.find('.changes').exists()).toBe(false)
    expect(wrapper.find('aside').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('contacts.vcf')
    expect(document.activeElement).toBe(wrapper.get('input').element)
    wrapper.unmount()
  })

  it('says when there is nothing to change', async () => {
    const wrapper = await load('BEGIN:VCARD\r\nTEL:+2348031234567\r\nEND:VCARD\r\n')

    await vi.waitFor(() => expect(wrapper.text()).toContain('No numbers need changing.'))
    expect(wrapper.find('aside').exists()).toBe(false)
  })

  it('rejects a file that is not a vCard', async () => {
    const wrapper = await load('name,number')

    await vi.waitFor(() =>
      expect(wrapper.find('[role="alert"]').text()).toContain('does not look like'),
    )
  })
})
