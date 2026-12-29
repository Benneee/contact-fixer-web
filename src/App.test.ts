import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import App from './App.vue'

describe('App', () => {
  it('shows the app name', () => {
    const wrapper = mount(App)

    expect(wrapper.get('h1').text()).toBe('Contact Fixer')
  })
})
