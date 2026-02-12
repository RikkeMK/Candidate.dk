import { describe, test, expect } from 'vitest'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { render } from 'vitest-browser-react'
import ProfileLayout from '~/routes/candidate/candidate'

describe('Candidate Profile Route', () => {
  test('should display candidate data from params', async () => {
    // 1. Create mock candidate data
    const mockCandidate = {
      _id: '507f1f77bcf86cd799439011',
      userId: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        avatar: null,
      },
      skills: [
        { _id: '1', title: 'React' },
        { _id: '2', title: 'TypeScript' }
      ],
      programs: [],
      personalCompetences: [],
      educationId: {
        title: 'PBA Web Development'
      },
      languages: [],
      prompts: [],
      visible: true,
      blocked: false
    }

    const mockCurrentUser = {
      _id: 'user123',
      email: 'viewer@example.com',
      role: 'visitor'
    }

    // 2. Create router med mocked loader
    const router = createMemoryRouter(
      [
        {
          path: '/candidates/:id',
          element: <ProfileLayout />,
          loader: () => ({
            candidate: mockCandidate,
            similarCandidates: [],
            currentUser: mockCurrentUser
          })
        }
      ],
      {
        initialEntries: ['/candidates/507f1f77bcf86cd799439011']
      }
    )

    // 3. Render router
    const screen = render(<RouterProvider router={router} />)

    // 4. Verify candidate data displays
    await expect.element(screen.getByText(/John Doe/i)).toBeVisible()
    await expect.element(screen.getByText(/React/i)).toBeVisible()
    await expect.element(screen.getByText(/PBA Web Development/i)).toBeVisible()
  })

  test('should work with different candidate IDs', async () => {
    // MongoDB ObjectId format (24 hex characters)
    const candidateIds = [
      '507f1f77bcf86cd799439011',
      '507f191e810c19729de860ea'
    ]

    // Loop gennem IDs og test hver
    for (const id of candidateIds) {
      const mockCandidate = {
        _id: id,
        userId: {
          firstName: 'Candidate',
          lastName: id.slice(0, 4), // Unique last name from ID
          email: `candidate${id}@example.com`,
        },
        skills: [],
        programs: [],
        personalCompetences: [],
        educationId: { title: 'Test Education' },
        languages: [],
        prompts: [],
      }

      const router = createMemoryRouter(
        [
          {
            path: '/candidates/:id',
            element: <ProfileLayout />,
            loader: () => ({
              candidate: mockCandidate,
              similarCandidates: [],
              currentUser: null
            })
          }
        ],
        {
          initialEntries: [`/candidates/${id}`]
        }
      )

      const screen = render(<RouterProvider router={router} />)

      // Verify unique candidate displays
      await expect.element(screen.getByText(new RegExp(id.slice(0, 4)))).toBeVisible()
    }
  })
})
