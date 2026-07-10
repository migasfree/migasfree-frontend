import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PieLegend from 'src/components/chart/PieLegend.vue'

// Mock vue3-gettext
const mockGettext = {
  $gettext: (msg) => msg,
}

describe('PieLegend.vue', () => {
  const defaultProps = {
    flatData: [
      {
        name: 'Group 1',
        value: 4,
        color: '#ff0000',
        index: 0,
        children: [
          {
            name: 'Child 1',
            value: 2,
            index: 0,
          },
        ],
      },
    ],
    dataTotal: 10,
    hoverIndex: -1,
    hoverSeries: -1,
    isDark: false,
    getOuterColor: () => '#00ff00',
  }

  const createWrapper = (props = {}) => {
    return mount(PieLegend, {
      props: {
        ...defaultProps,
        ...props,
      },
      global: {
        mocks: {
          ...mockGettext,
        },
        stubs: {
          'q-list': { template: '<div><slot /></div>' },
          'q-item': {
            template:
              '<div class="q-item" @click="$emit(\'click\')"><slot /></div>',
            props: ['clickable', 'dense'],
          },
          'q-item-section': {
            template: '<div><slot /></div>',
            props: ['avatar', 'side'],
          },
          'q-item-label': { template: '<div><slot /></div>' },
          'q-badge': {
            template:
              '<span class="q-badge" :color="color" :text-color="textColor"><slot /></span>',
            props: ['color', 'textColor'],
          },
        },
        directives: {
          ripple: {},
        },
      },
    })
  }

  it('renders parent and child items with correct percentages', () => {
    const wrapper = createWrapper()
    const text = wrapper.text()
    expect(text).toContain('Group 1')
    expect(text).toContain('40.0%')
    expect(text).toContain('Child 1')
    expect(text).toContain('20.0%')
  })

  it('sets light mode theme colors on badges when isDark is false', () => {
    const wrapper = createWrapper({ isDark: false })
    const badges = wrapper.findAll('.q-badge')
    expect(badges.length).toBe(2)
    expect(badges[0].attributes('color')).toBe('grey-4')
    expect(badges[0].attributes('text-color')).toBe('grey-10')
  })

  it('sets dark mode theme colors on badges when isDark is true', () => {
    const wrapper = createWrapper({ isDark: true })
    const badges = wrapper.findAll('.q-badge')
    expect(badges.length).toBe(2)
    expect(badges[0].attributes('color')).toBe('grey-8')
    expect(badges[0].attributes('text-color')).toBe('grey-2')
  })
})
