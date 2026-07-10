import { api } from './api'

export async function sendChatMessage(message: string): Promise<string> {
  const response = await api.post<{ reply: string }>('/chat', { message })
  return response.data.reply
}