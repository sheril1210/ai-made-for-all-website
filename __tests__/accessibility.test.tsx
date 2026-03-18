import React from 'react'
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

describe('Accessibility Standards', () => {
  it('should have no accessibility violations in the basic component structure', async () => {
    const { container } = render(
      <main id="main-content">
        <h1>Accessibility Test</h1>
        <nav role="navigation">
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/courses">Courses</a></li>
          </ul>
        </nav>
        <section>
          <p>This is a test of the accessibility infrastructure to ensure CI passes correctly.</p>
        </section>
      </main>
    )
    
    // @ts-ignore - container might be broader than what axe wants in some versions but works for testing
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
