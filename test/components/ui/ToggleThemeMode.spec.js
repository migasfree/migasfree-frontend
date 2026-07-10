import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ToggleThemeMode from 'src/components/ui/ToggleThemeMode.vue'

// Mock vue3-gettext
const mockGettext = {
  $gettext: (msg) => msg,
}

vi.mock('vue3-gettext', () => ({
  useGettext: () => mockGettext,
}))

// Mock Quasar
const mockDark = {
  isActive: false,
  set: vi.fn(),
}

vi.mock('quasar', () => ({
  useQuasar: () => ({
    dark: mockDark,
  }),
}))

describe('ToggleThemeMode.vue', () => {
  const createWrapper = () => {
    return mount(ToggleThemeMode, {
      global: {
        mocks: {
          $q: {
            dark: mockDark,
          },
          ...mockGettext,
        },
        stubs: {
          'q-btn': {
            template: '<button class="q-btn"><slot /></button>',
            props: ['flat', 'round', 'icon'],
          },
          'q-tooltip': {
            template: '<span class="q-tooltip"><slot /></span>',
          },
          'q-menu': {
            template: '<div class="q-menu"><slot /></div>',
          },
          'q-list': {
            template: '<div class="q-list"><slot /></div>',
          },
          'q-item': {
            template:
              '<div class="q-item" @click="$emit(\'click\')"><slot /></div>',
            props: ['clickable', 'active', 'active-class'],
          },
          'q-item-section': {
            template: '<div class="q-item-section"><slot /></div>',
            props: ['avatar'],
          },
          'q-icon': {
            template: '<i class="q-icon" />',
            props: ['name', 'size'],
          },
        },
      },
    })
  }

  beforeEach(() => {
    mockDark.isActive = false
    mockDark.set.mockClear()
    localStorage.clear()
  })

  it('renders correctly', () => {
    const wrapper = createWrapper()
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.q-btn').exists()).toBe(true)
  })

  it('renders dropdown variant correctly when dropdown prop is true', () => {
    const wrapper = mount(ToggleThemeMode, {
      props: {
        dropdown: true,
      },
      global: {
        mocks: {
          $q: {
            dark: mockDark,
          },
          ...mockGettext,
        },
        stubs: {
          'q-btn': {
            template:
              '<button class="q-btn" :class="{ \'q-btn--round\': round }"><slot /></button>',
            props: ['flat', 'round', 'icon', 'dense', 'no-caps', 'color'],
          },
          'q-tooltip': {
            template: '<span class="q-tooltip"><slot /></span>',
          },
          'q-menu': {
            template: '<div class="q-menu"><slot /></div>',
          },
          'q-list': {
            template: '<div class="q-list"><slot /></div>',
          },
          'q-item': {
            template:
              '<div class="q-item" @click="$emit(\'click\')"><slot /></div>',
            props: ['clickable', 'active', 'active-class'],
          },
          'q-item-section': {
            template: '<div class="q-item-section"><slot /></div>',
            props: ['avatar'],
          },
          'q-icon': {
            template: '<i class="q-icon" :class="name" />',
            props: ['name', 'size'],
          },
        },
      },
    })

    expect(wrapper.find('.q-btn').exists()).toBe(true)
    expect(wrapper.find('.q-btn').classes()).not.toContain('q-btn--round')
    expect(wrapper.find('.mdi-chevron-up').exists()).toBe(true)
  })

  it('selects light mode on click, updates localStorage and dispatches event', async () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')
    const wrapper = createWrapper()

    // Find item with @click for light
    const items = wrapper.findAll('.q-item')
    // Option 0: light, Option 1: dark, Option 2: system
    await items[0].trigger('click')

    expect(localStorage.getItem('theme')).toBe('light')
    expect(dispatchSpy).toHaveBeenCalled()
    const lastEvent =
      dispatchSpy.mock.calls[dispatchSpy.mock.calls.length - 1][0]
    expect(lastEvent.type).toBe('theme-changed')
    expect(lastEvent.detail).toBe('light')
    dispatchSpy.mockRestore()
  })

  it('selects dark mode on click, updates localStorage and dispatches event', async () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')
    const wrapper = createWrapper()

    const items = wrapper.findAll('.q-item')
    await items[1].trigger('click')

    expect(localStorage.getItem('theme')).toBe('dark')
    expect(dispatchSpy).toHaveBeenCalled()
    const lastEvent =
      dispatchSpy.mock.calls[dispatchSpy.mock.calls.length - 1][0]
    expect(lastEvent.type).toBe('theme-changed')
    expect(lastEvent.detail).toBe('dark')
    dispatchSpy.mockRestore()
  })

  it('selects system mode on click, updates localStorage and dispatches event', async () => {
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')
    const wrapper = createWrapper()

    const items = wrapper.findAll('.q-item')
    await items[2].trigger('click')

    expect(localStorage.getItem('theme')).toBe('system')
    expect(dispatchSpy).toHaveBeenCalled()
    const lastEvent =
      dispatchSpy.mock.calls[dispatchSpy.mock.calls.length - 1][0]
    expect(lastEvent.type).toBe('theme-changed')
    expect(lastEvent.detail).toBe('system')
    dispatchSpy.mockRestore()
  })

  it('shows correct tooltip text based on active theme option', async () => {
    localStorage.setItem('theme', 'light')
    let wrapper = createWrapper()
    expect(wrapper.find('.q-tooltip').text()).toContain('Theme: Light')

    localStorage.setItem('theme', 'dark')
    wrapper = createWrapper()
    expect(wrapper.find('.q-tooltip').text()).toContain('Theme: Dark')

    localStorage.setItem('theme', 'system')
    wrapper = createWrapper()
    expect(wrapper.find('.q-tooltip').text()).toContain('Theme: System')
  })
})
