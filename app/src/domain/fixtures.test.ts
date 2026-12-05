import { describe, expect, it } from 'vitest'
import {
  mayItineraryVersions,
  octoberHotel,
  referenceNumberTrip,
  rentalCarPastFlight,
} from './fixtures'

describe('study fixtures', () => {
  it('gives the October hotel four check-in fields, each with its own source sentence', () => {
    expect(octoberHotel.checkIn).toHaveLength(4)

    const sentences = octoberHotel.checkIn.map((field) => field.source.sentence)
    expect(new Set(sentences).size).toBe(4)
    expect(octoberHotel.checkIn.every((field) => field.status === 'found' && field.value.trim() !== '')).toBe(
      true,
    )
  })

  it('keeps the rental car return later than the changed flight', () => {
    expect(Date.parse(rentalCarPastFlight.rentalCar.returnAt)).toBeGreaterThan(
      Date.parse(rentalCarPastFlight.changedFlight.arrival),
    )
  })

  it('has eight itinerary versions of the same May booking', () => {
    expect(mayItineraryVersions.versions).toHaveLength(8)

    const confirmations = new Set(
      mayItineraryVersions.versions.map((version) => version.confirmation.value),
    )
    expect(confirmations).toEqual(new Set([mayItineraryVersions.versions[0].confirmation.value]))
    expect(mayItineraryVersions.versions.every((version) => version.changeSummary === null)).toBe(true)
  })

  it('lists at least eight labeled reference numbers', () => {
    expect(referenceNumberTrip.references.length).toBeGreaterThanOrEqual(8)
    expect(
      referenceNumberTrip.references.every(
        (reference) => reference.label.trim() !== '' && reference.field.status === 'found',
      ),
    ).toBe(true)
  })
})
