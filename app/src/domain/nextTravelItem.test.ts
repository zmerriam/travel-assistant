import { describe, expect, it } from 'vitest'
import { travelDayTrip } from './fixtures'
import { nextTravelItem } from './nextTravelItem'

const duringTheTravelDay = new Date('2026-11-22T12:00:00Z')

describe('nextTravelItem', () => {
  it('picks the flight later today over the hotel tomorrow', () => {
    expect(nextTravelItem([travelDayTrip.flight, travelDayTrip.hotel], duringTheTravelDay)).toBe(
      travelDayTrip.flight,
    )
  })

  it('picks the earlier of two items later today', () => {
    expect(
      nextTravelItem([travelDayTrip.laterFlight, travelDayTrip.flight], duringTheTravelDay),
    ).toBe(travelDayTrip.flight)
  })

  it('returns null when every item is already over', () => {
    expect(
      nextTravelItem(
        [travelDayTrip.flight, travelDayTrip.laterFlight, travelDayTrip.hotel],
        new Date('2026-11-24T12:00:00Z'),
      ),
    ).toBeNull()
  })

  it('keeps the chosen flight terminal, gate, time, and labeled confirmation from the fixture', () => {
    const next = nextTravelItem([travelDayTrip.hotel, travelDayTrip.flight], duringTheTravelDay)

    expect(next).toMatchObject({
      terminal: travelDayTrip.flight.terminal,
      gate: travelDayTrip.flight.gate,
      time: travelDayTrip.flight.time,
      confirmation: travelDayTrip.flight.confirmation,
    })
  })

  it('returns the same item when the input does not change', () => {
    const items = [travelDayTrip.flight, travelDayTrip.hotel]
    expect(nextTravelItem(items, duringTheTravelDay)).toBe(nextTravelItem(items, duringTheTravelDay))
  })
})
