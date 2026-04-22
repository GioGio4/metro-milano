export interface Route {
  id: string
  percorsoRef: string
  terminus: [string, string]
  stationCount: number
  stationIds: string[]
}

export interface Line {
  id: string
  name: string
  color: string
  textColor: string
  routes: Route[]
}

export interface Station {
  id: string
  name: string
  lines: string[]
  isInterchange: boolean
  lat: number
  lon: number
  poi: string[]
  sourceIds: string[]
}
