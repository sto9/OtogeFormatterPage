// OtogeFormatter API Client Service for Vue

export interface ApiResponse {
  results: string[]
  types?: string[]
  success: boolean
  error?: string
}

export interface ApiStatus {
  message: string
  usage: string
  version: string
}

class FormatterAPIService {
  private apiUrl: string

  constructor() {
    // 表記揺れ修正 API(旧: GAS の OtogeFormatterGAS)。対応機種は chunithm / sdvx のみ
    this.apiUrl = 'https://functions.nurunchu.com/find-similar-music'
  }

  /**
   * APIステータスをチェック
   */
  async checkStatus(): Promise<ApiStatus | null> {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'GET',
        redirect: 'follow',
        mode: 'cors'
        // GETリクエストはシンプルリクエストなのでヘッダーは不要
      })
      return await response.json()
    } catch (error) {
      console.error('API status check failed:', error)
      return null
    }
  }

  /**
   * 表記揺れを修正
   */
  async fixSongs(
    gameType: 'chunithm' | 'sdvx' | 'maimai' | 'ongeki',
    format: string,
    songs: string[]
  ): Promise<{ results: string[]; types: string[] }> {
    try {
      // Content-Type を text/plain にして、プリフライトリクエストを発生させない
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        redirect: 'follow',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain' // application/jsonではなくtext/plainを使用
        },
        body: JSON.stringify({
          gameType,
          format,
          songs
        })
      })

      const data: ApiResponse = await response.json()

      if (!data.success) {
        throw new Error(data.error || 'API request failed')
      }

      return {
        results: data.results,
        types: data.types || []
      }
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }
}

// シングルトンインスタンスをエクスポート
export const formatterApi = new FormatterAPIService()