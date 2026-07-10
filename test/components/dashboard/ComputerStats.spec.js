import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ComputerStats from 'src/components/dashboard/ComputerStats.vue'

vi.mock('components/chart/Pie', () => ({
  default: {
    name: 'PieChart',
    template:
      '<div class="pie-chart-stub" @click="$emit(\'get-link\', { data: {} })"></div>',
    emits: ['get-link'],
  },
}))

describe('ComputerStats.vue', () => {
  const createWrapper = () => {
    return mount(ComputerStats)
  }

  it('renders three PieChart components', () => {
    const wrapper = createWrapper()
    const charts = wrapper.findAll('.pie-chart-stub')
    expect(charts.length).toBe(3)
  })

  it('emits get-link when a child PieChart triggers get-link', async () => {
    const wrapper = createWrapper()
    const chart = wrapper.find('.pie-chart-stub')
    await chart.trigger('click')

    expect(wrapper.emitted('get-link')).toBeTruthy()
    expect(wrapper.emitted('get-link')[0][0]).toEqual({ data: {} })
  })
})
