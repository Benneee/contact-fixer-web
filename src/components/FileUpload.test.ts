import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import FileUpload from './FileUpload.vue'

const file = new File(['BEGIN:VCARD'], 'contacts.vcf')

describe('FileUpload', () => {
  it('emits a picked file', async () => {
    const wrapper = mount(FileUpload)
    const input = wrapper.get('input')
    Object.defineProperty(input.element, 'files', { value: [file] })

    await input.trigger('change')

    expect(wrapper.emitted('select')).toEqual([[file]])
  })

  it('emits a dropped file', async () => {
    const wrapper = mount(FileUpload)

    await wrapper.get('.drop-zone').trigger('drop', { dataTransfer: { files: [file] } })

    expect(wrapper.emitted('select')).toEqual([[file]])
  })
})
