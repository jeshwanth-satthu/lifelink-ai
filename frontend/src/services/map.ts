import { api } from './api'
import type { MapData } from '../types/map'

export async function getMapData(): Promise<MapData> {
  const response = await api.get<MapData>('/map')
  return response.data
}